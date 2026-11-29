package com.qiqu.kids

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import java.util.Locale

class MainActivity : Activity() {

    private lateinit var web: WebView
    private lateinit var tts: TtsBridge

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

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

    override fun onPause() {
        tts.cancel()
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

// WebView 没有 speechSynthesis，语音引导走原生 TTS 桥
class TtsBridge(context: Context) : TextToSpeech.OnInitListener {

    private val engine = TextToSpeech(context.applicationContext, this)
    private var ready = false
    private var rate = 0.95f

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            engine.setLanguage(Locale.CHINA)
            engine.setPitch(1.2f)
            engine.setSpeechRate(rate)
            ready = true
        }
    }

    @JavascriptInterface
    fun speak(text: String) {
        if (ready) engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "qiqu")
    }

    @JavascriptInterface
    fun cancel() {
        engine.stop()
    }

    @JavascriptInterface
    fun setRate(r: Float) {
        rate = r.coerceIn(0.6f, 1.2f)
        if (ready) engine.setSpeechRate(rate)
    }

    fun shutdown() {
        engine.stop()
        engine.shutdown()
    }
}