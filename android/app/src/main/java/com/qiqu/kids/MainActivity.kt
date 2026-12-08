package com.qiqu.kids

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.util.Locale

class MainActivity : Activity() {

    private lateinit var web: WebView
    private lateinit var tts: TtsBridge
    private val main = Handler(Looper.getMainLooper())
    private val prefs by lazy { getSharedPreferences("qiqu", Context.MODE_PRIVATE) }
    private val releaseAuto = Runnable { requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR }
    // 跟读要麦克风：网页发权限请求时先问系统，答应/拒绝再把结果交回 WebView
    private var pendingAudio: PermissionRequest? = null
    private val reqMic = 7

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        // 先把上次选的方向顶上，省得等网页加载完才转（网页加载后还会再报一次同样的值）
        applyOrient(prefs.getString("orient", "auto-landscape") ?: "auto-landscape")

        tts = TtsBridge(this)
        web = newWebView()
        setContentView(web)
    }

    // 建 WebView 的这堆设置只能有一个出处：渲染进程被系统杀掉时要原样重建一个，
    // 复制一份的话下次改设置就会漏掉那条路
    @SuppressLint("SetJavaScriptEnabled")
    private fun newWebView(): WebView {
        val v = WebView(this)
        v.settings.javaScriptEnabled = true
        v.settings.domStorageEnabled = true
        v.settings.mediaPlaybackRequiresUserGesture = false
        v.settings.setSupportZoom(false)
        v.settings.builtInZoomControls = false
        v.settings.displayZoomControls = false
        v.settings.textZoom = 100
        v.settings.allowFileAccess = false
        v.setBackgroundColor(0xFFFFF6E9.toInt())
        v.addJavascriptInterface(tts, "AndroidTts")
        v.addJavascriptInterface(AppBridge { mode ->
            prefs.edit().putString("orient", mode).apply()
            main.post { applyOrient(mode) }
        }, "AndroidApp")
        v.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                val wantAudio = request.resources.any { it == PermissionRequest.RESOURCE_AUDIO_CAPTURE }
                if (!wantAudio) { request.deny(); return }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                } else {
                    pendingAudio = request
                    requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), reqMic)
                }
            }
        }
        v.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                return request.url.scheme != "file"
            }

            // 低端机上首页那十几张内联 SVG 能把渲染进程撑爆。不接这个回调的话系统直接杀掉整个
            // 应用，孩子看到的就是「一点图标就闪没」；接住之后重建一个，回到首页重来
            override fun onRenderProcessGone(view: WebView?, detail: RenderProcessGoneDetail?): Boolean {
                main.post { rebuildWeb() }
                return true
            }

            // 上限按「连续」算，不按「这局一共崩过几次」算。不加这条的话一次长玩耍里
            // 零散崩过两次，第三次（哪怕已经是半小时后、完全另一回事）就直接被踢出应用
            override fun onPageFinished(view: WebView, url: String) {
                main.post { rebuilds = 0 }
            }
        }
        v.loadUrl("file:///android_asset/index.html")
        return v
    }

    private var destroyed = false
    // 重建要有上限：如果这台机器一加载这页就撑爆渲染进程，无限重建就是「屏幕一直闪、永远进不去」，
    // 还不如退出去让家长重开一次。两次算上限
    private var rebuilds = 0
    private fun rebuildWeb() {
        if (destroyed) return
        if (++rebuilds > 2) {
            android.util.Log.w("qiqu", "渲染进程连续崩了三次，不再重建，退出重开")
            finish()
            return
        }
        // 渲染进程已经没了，旧 WebView 上任何操作都可能抛，拆掉时别让它把重建这条路也带崩
        try {
            web.destroy()
        } catch (e: Exception) {
            android.util.Log.w("qiqu", "崩掉的 WebView 没能干净拆除：" + e.message)
        }
        web = newWebView()
        setContentView(web)
        // 崩在后台时重建出来的新实例是活的，得按当前状态再冻一次，否则退到后台它还在空转
        if (paused) { jsFlushed = true; web.onPause() }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode != reqMic) return
        val r = pendingAudio
        pendingAudio = null
        if (r == null) return
        if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            r.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
        } else {
            r.deny()   // 拒绝就拒绝，网页那边会退回「先用听的」，不弹第二次
        }
    }

    // 单页应用没有浏览历史：返回键交给网页处理（回首页/关弹窗），首页时才退出，休息屏时不响应
    // 判「该不该退」要反过来问：网页明确说了留下（stay/ok）才不退。原来只认 "exit"，
    // 一旦 __qBack 里抛异常回调拿到 null，孩子在首页按返回就永远退不出去，只能强杀
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        try {
            web.evaluateJavascript("window.__qBack ? window.__qBack() : 'exit'") { result ->
                if (result != "\"stay\"" && result != "\"ok\"") finish()
            }
        } catch (e: Exception) {
            finish()   // 网页都问不出来了（渲染进程崩过还没重建完），留着这一屏也没法玩，直接退
        }
    }

    // 固定的就一直锁住；自动的先摆到默认方向，1.2 秒后把传感器交还给系统
    private fun applyOrient(mode: String) {
        main.removeCallbacks(releaseAuto)
        requestedOrientation =
            if (mode == "portrait" || mode == "auto-portrait") ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
            else ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        if (mode.startsWith("auto-")) main.postDelayed(releaseAuto, 1200)
    }

    // 注入脚本和冻住 JS 的先后没有保证：saveNow 可能还没跑就被 onPause 停了
    private var jsFlushed = false
    // 兜底那次暂停必须能被撤掉：拉一下通知栏、锁屏快进快出都只要 100ms，
    // 而回调要等渲染主线程排队（那一刻正压着首页十几张内联 SVG），经常拖过 200ms。
    // 兜底在恢复之后才醒就把 WebView 冻住了，而再没人调 onResume —— 屏幕亮着、字还在，
    // 点什么都没反应也没声音，孩子只会以为程序坏了
    private var paused = false
    private val pauseFallback = Runnable { if (paused && !jsFlushed) { jsFlushed = true; web.onPause() } }

    override fun onPause() {
        paused = true
        tts.cancel()
        // 网页里的存档是 200ms 防抖写的，onPause 会直接冻住 JS：先把这一笔冲下去再暂停，
        // 否则宝宝刚赚的星星和这几秒用时会在锁屏后丢掉。hush 是同一趟车：朗读和唱歌是
        // <audio> 在放，原生 tts.cancel 管不到，不在这里停就会听见首页在背后念刚才那句。
        // __qPause 还会把故事/诗词的接力链断掉，免得出后台再回来时定时器一起醒、没声地跳段
        jsFlushed = false
        try {
            web.evaluateJavascript("if(window.__qPause)__qPause();else{if(window.hush)hush();if(window.saveNow)saveNow();}") {
                if (paused && !jsFlushed) { jsFlushed = true; web.onPause() }
            }
        } catch (e: Exception) {
            // 渲染进程刚崩、重建还排在队里时，对这只死掉的 WebView 调 JS 会直接抛：
            // 那就别指望冲存档了，冻住就行，退到后台不该变成崩溃
            jsFlushed = true
            try { web.onPause() } catch (ignored: Exception) {}
        }
        // 页面还没加载完时回调根本不会来，200ms 兜底暂停，别让 WebView 在后台空转
        main.postDelayed(pauseFallback, 200)
        super.onPause()
    }

    override fun onResume() {
        paused = false
        main.removeCallbacks(pauseFallback)
        jsFlushed = true
        super.onResume()
        try {
            web.onResume()
        } catch (e: Exception) {
            android.util.Log.w("qiqu", "恢复时 WebView 还没重建好：" + e.message)
        }
    }

    override fun onDestroy() {
        // 200ms 兜底和 1.2s 放方向那两条 Runnable 都还挂在队列里：应用都没了还在跑，
        // 前者会对已 destroy 的 WebView 调 onPause()（部分内核直接抛），后者会把传感器改回全向
        destroyed = true
        paused = false
        main.removeCallbacks(pauseFallback)
        main.removeCallbacks(releaseAuto)
        tts.shutdown()
        try {
            web.destroy()
        } catch (e: Exception) {
            android.util.Log.w("qiqu", "退出时 WebView 拆除失败：" + e.message)
        }
        super.onDestroy()
    }
}

// 网页只管报方向，怎么锁、什么时候放开都在这里
class AppBridge(private val onOrient: (String) -> Unit) {
    @JavascriptInterface
    fun setOrient(mode: String) = onOrient(mode)
}

// WebView 没有 speechSynthesis，语音引导走原生 TTS 桥
class TtsBridge(context: Context) : TextToSpeech.OnInitListener {

    private val appContext = context.applicationContext
    private val main = Handler(Looper.getMainLooper())
    private var engine: TextToSpeech? = null
    @Volatile private var ready = false
    @Volatile private var rate = 0.95f
    // 就绪前排队的句子：(文本, 是否掐断前一句)。原来只有一个格子，冷启动那几百毫秒里
    // 网页连着报「一条、两条、三条」会互相覆盖，孩子只听见最后一条
    private val pending = ArrayList<Pair<String, Boolean>>()
    private var retries = 0
    // 重试用的 Runnable 要留个引用，页面没了就得撤掉：不然应用已经不在了，
    // 600ms 后还是新建一个引擎并把队列里的句子念给空气听
    private val retryInit = Runnable { engine = TextToSpeech(appContext, this) }

    init { main.post { engine = TextToSpeech(appContext, this) } }

    override fun onInit(status: Int) {
        val e = engine ?: return
        if (status != TextToSpeech.SUCCESS) {
            // 引擎刚被启用/重启时可能暂时不可用，重试两次
            if (retries < 2) {
                retries++
                e.shutdown()
                engine = null
                main.postDelayed(retryInit, 600)
            } else {
                // 放弃这条路原来把引擎漏在原地没关：冷启动失败满两次之后，这台机器上就多一个
                // 永远不会再被 shutdown 的 TextToSpeech 实例占着内存
                e.shutdown()
                engine = null
                // 彻底念不出时排队的句子必须扔掉：家长去系统设置启用引擎之后，
                // 这一堆陈年文本会一起涌出来，念给已经不在那一屏的孩子听
                pending.clear()
                Toast.makeText(appContext, "系统语音引擎不可用，请在设置里启用中文语音", Toast.LENGTH_LONG).show()
            }
            return
        }
        // 成功一次就把计数清零：否则冷启动偶然失败过一回，日后引擎再抽风会直接走上面的放弃分支，
        // 连一次重试都不给
        retries = 0
        // 缺中文语音包时引擎更常报的是 LANG_MISSING(-2)，原来只判 LANG_MISSING_DATA 会漏过去，
        // 漏过去就照旧 ready=true，用英文腔念中文或者干脆一声不出
        val lang = e.setLanguage(Locale.CHINA)
        if (lang != TextToSpeech.LANG_AVAILABLE && lang != TextToSpeech.LANG_COUNTRY_AVAILABLE) {
            e.setLanguage(Locale.CHINESE)
        }
        e.setPitch(1.2f)
        e.setSpeechRate(rate)
        ready = true
        if (pending.isNotEmpty()) {
            val queued = ArrayList(pending)
            pending.clear()
            // 第一句按调用方原本的意图（speak 掐断、enqueue 接龙），后面全排队，
            // 否则每一句都是 QUEUE_FLUSH，只有最后一句留得住
            queued.forEachIndexed { i, (text, flush) -> if (i == 0 && flush) say(text) else add(text) }
        }
    }

    private fun say(text: String) {
        main.post { engine?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "qiqu") }
    }

    private fun add(text: String) {
        main.post { engine?.speak(text, TextToSpeech.QUEUE_ADD, null, "qiqu") }
    }

    @JavascriptInterface
    fun speak(text: String) {
        if (ready) say(text) else queue(text, true)
    }

    // 连着报一串数字时排队念：speak 是 QUEUE_FLUSH，下一句会把上一句的尾巴掐掉，
    // 「一条、两条」就念成了「一条、两」——JS 那边算不准一句要念多久，交给引擎自己接
    @JavascriptInterface
    fun enqueue(text: String) {
        if (ready) add(text) else queue(text, false)
    }

    // 引擎就绪前 @JavascriptInterface 可能在子线程被调用，队列只在主线程动，别在这里直接改
    private fun queue(text: String, flush: Boolean) {
        main.post {
            if (ready) { if (flush) say(text) else add(text) }
            else if (pending.size < 32) pending.add(text to flush)
            // 冷启动那几百毫秒里数字游戏能连报十句以上，8 格会把总结句丢掉，
            // 而且丢得毫无痕迹。放宽到 32 句，真溢出了也要在 logcat 留一行
            else android.util.Log.w("qiqu", "TTS 就绪前排队的句子溢出，丢掉一句：" + text)
        }
    }

    @JavascriptInterface
    fun cancel() {
        main.post { pending.clear(); engine?.stop() }
    }

    @JavascriptInterface
    fun setRate(r: Float) {
        rate = r.coerceIn(0.6f, 1.2f)
        main.post { if (ready) engine?.setSpeechRate(rate) }
    }

    fun shutdown() {
        main.post {
            main.removeCallbacks(retryInit)
            engine?.stop(); engine?.shutdown(); engine = null
            ready = false
            pending.clear()
        }
    }
}