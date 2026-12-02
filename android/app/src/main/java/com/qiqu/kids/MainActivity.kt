package com.qiqu.kids

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.pm.ActivityInfo
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.view.WindowManager
import android.webkit.JavascriptInterface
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

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        // 先把上次选的方向顶上，省得等网页加载完才转（网页加载后还会再报一次同样的值）
        applyOrient(prefs.getString("orient", "auto-landscape") ?: "auto-landscape")

        tts = TtsBridge(this)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.setSupportZoom(false)
        web.settings.builtInZoomControls = false
        web.settings.displayZoomControls = false
        web.settings.textZoom = 100
        web.settings.allowFileAccess = false
        web.setBackgroundColor(0xFFFFF6E9.toInt())
        web.addJavascriptInterface(tts, "AndroidTts")
        web.addJavascriptInterface(AppBridge { mode ->
            prefs.edit().putString("orient", mode).apply()
            main.post { applyOrient(mode) }
        }, "AndroidApp")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                return request.url.scheme != "file"
            }
        }
        web.loadUrl("file:///android_asset/index.html")
        setContentView(web)
    }

    // 单页应用没有浏览历史：返回键交给网页处理（回首页/关弹窗），首页时才退出，休息屏时不响应
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        web.evaluateJavascript("window.__qBack ? window.__qBack() : 'exit'") { result ->
            if (result == "\"exit\"") finish()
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

    override fun onPause() {
        tts.cancel()
        // 网页里的存档是 200ms 防抖写的，onPause 会直接冻住 JS：先把这一笔冲下去再暂停，
        // 否则宝宝刚赚的星星和这几秒用时会在锁屏后丢掉。hush 是同一趟车：朗读和唱歌是
        // <audio> 在放，原生 tts.cancel 管不到，不在这里停就会听见首页在背后念刚才那句
        web.evaluateJavascript("if(window.hush)hush();if(window.saveNow)saveNow();", null)
        web.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
    }

    override fun onDestroy() {
        tts.shutdown()
        web.destroy()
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
    @Volatile private var pending: String? = null
    private var retries = 0

    init { main.post { engine = TextToSpeech(appContext, this) } }

    override fun onInit(status: Int) {
        val e = engine ?: return
        if (status != TextToSpeech.SUCCESS) {
            // 引擎刚被启用/重启时可能暂时不可用，重试两次
            if (retries < 2) {
                retries++
                e.shutdown()
                engine = null
                main.postDelayed({ engine = TextToSpeech(appContext, this) }, 600)
            } else {
                Toast.makeText(appContext, "系统语音引擎不可用，请在设置里启用中文语音", Toast.LENGTH_LONG).show()
            }
            return
        }
        if (e.setLanguage(Locale.CHINA) == TextToSpeech.LANG_MISSING_DATA) {
            e.setLanguage(Locale.CHINESE)
        }
        e.setPitch(1.2f)
        e.setSpeechRate(rate)
        ready = true
        pending?.let { say(it); pending = null }
    }

    private fun say(text: String) {
        main.post { engine?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "qiqu") }
    }

    private fun add(text: String) {
        main.post { engine?.speak(text, TextToSpeech.QUEUE_ADD, null, "qiqu") }
    }

    @JavascriptInterface
    fun speak(text: String) {
        if (ready) say(text) else pending = text
    }

    // 连着报一串数字时排队念：speak 是 QUEUE_FLUSH，下一句会把上一句的尾巴掐掉，
    // 「一条、两条」就念成了「一条、两」——JS 那边算不准一句要念多久，交给引擎自己接
    @JavascriptInterface
    fun enqueue(text: String) {
        if (ready) add(text) else pending = text
    }

    @JavascriptInterface
    fun cancel() {
        pending = null
        main.post { engine?.stop() }
    }

    @JavascriptInterface
    fun setRate(r: Float) {
        rate = r.coerceIn(0.6f, 1.2f)
        main.post { if (ready) engine?.setSpeechRate(rate) }
    }

    fun shutdown() {
        main.post { engine?.stop(); engine?.shutdown(); engine = null }
    }
}