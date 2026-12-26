package io.github.kt3kstudio.pyro

import android.os.Bundle
import android.view.ViewGroup.LayoutParams
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import io.github.kt3k.gawa.GawaAssets
import io.github.kt3k.gawa.GawaBridge
import io.github.kt3k.gawa.GawaError
import io.github.kt3k.gawa.GawaWebViewClient
import java.io.File
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.serialization.Serializable

@Serializable
data class PutSave(val json: String)

/** 同梱した Web 版(assets/www)を WebView に出し、src/host.ts の頼みに答える */
class MainActivity : ComponentActivity() {
    private val scope = MainScope()
    private lateinit var webView: WebView
    private lateinit var bridge: GawaBridge

    override fun onCreate(savedInstanceState: Bundle?) {
        val night = SystemBarStyle.dark(getColor(R.color.night))
        enableEdgeToEdge(night, night)
        super.onCreate(savedInstanceState)
        if (BuildConfig.DEBUG) WebView.setWebContentsDebuggingEnabled(true)

        webView = WebView(this)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.textZoom = 100 // 盤面に収まるように組んだ字の大きさを保つ
        webView.setBackgroundColor(getColor(R.color.night))
        webView.isVerticalScrollBarEnabled = false
        webView.overScrollMode = WebView.OVER_SCROLL_NEVER
        webView.webViewClient = object : GawaWebViewClient(GawaAssets.loader(this)) {
            // メモリ不足で描画側が止められたら、開き直す。進み具合は保存してある
            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                recreate()
                return true
            }
        }

        // 時計や戻るボタンの帯と切り欠きを避ける。その部分は夜の色で埋まる
        val root = FrameLayout(this)
        root.setBackgroundColor(getColor(R.color.night))
        root.addView(webView, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        ViewCompat.setOnApplyWindowInsetsListener(root) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(root)

        val save = File(filesDir, "save.json")
        bridge = GawaBridge(webView, scope = scope)
        bridge.router.register<PutSave, Unit>("save.put") {
            // 書きかけで落ちても前の控えが残るように、書いてから名前を替える
            val tmp = File(filesDir, "save.json.tmp")
            tmp.writeText(it.json)
            if (!tmp.renameTo(save)) throw GawaError("io", "could not write the save")
        }
        bridge.router.register<Unit, String?>("save.get") { if (save.exists()) save.readText() else null }

        // 「戻る」は、問題から地図へ。地図では、アプリを裏に回す
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else moveTaskToBack(true)
            }
        })
        webView.loadUrl(GawaAssets.url())
    }

    // 裏に回ったら、絵の動きと音を止める
    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onDestroy() {
        bridge.dispose()
        scope.cancel()
        webView.destroy()
        super.onDestroy()
    }
}
