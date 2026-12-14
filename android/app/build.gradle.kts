plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.qiqu.kids"
    compileSdk = 34

    // 版本名和安装序号都只读 js/core.js，省得改了一处忘了另一处。
    val coreJs = runCatching { rootProject.file("../js/core.js").readText() }.getOrNull() ?: ""
    val appVer = Regex("""APP_VER = '([\d.]+)'""").find(coreJs)?.groupValues?.get(1)
    // 宁可不产出包，也别产出一个装不上的包：兜底成 1.0.0 会算出比线上更小的 versionCode，
    // 升级安装直接被 INSTALL_FAILED_VERSION_DOWNGRADE 拒掉，而 allowBackup=false 意味着
    // 唯一的出路是卸载重装 = 宝宝攒的星星和贴纸全没，构建日志却一片绿色
    if (appVer == null) throw IllegalStateException("读不到 js/core.js 里的 APP_VER，拒绝构建（别用兜底版本号，会装不上）")
    val verParts = appVer.split(".").map { it.toIntOrNull() ?: throw IllegalStateException("APP_VER 不是三段数字：$appVer") }
    if (verParts.size != 3) throw IllegalStateException("APP_VER 必须是三段数字：$appVer")

    // versionCode 只增不减，和版本名解耦：0.1.42 用 major*10000+... 只算出 142，
    // 比线上 1.0.41 的 10401 小，安卓会拒绝覆盖安装。APP_BUILD 每次发版 +1；
    // 老分支没有这个字段时退回按三段数字算。
    val appBuild = Regex("""APP_BUILD = (\d+)""").find(coreJs)?.groupValues?.get(1)?.toIntOrNull()
    val fallbackCode = verParts.getOrElse(0) { 0 } * 10000 + verParts.getOrElse(1) { 0 } * 100 + verParts.getOrElse(2) { 0 }
    if (appBuild == null) {
        // 只取末段当 versionCode 会在 1.0.99 → 1.1.0 时退回 0，安卓拒绝降级安装
        if (verParts[2] > 99) throw IllegalStateException("patch 段超过 99 会和下一个 minor 撞号：$appVer")
        if (verParts[1] > 99) throw IllegalStateException("minor 段超过 99 会和下一个 major 撞号：$appVer")
    }

    defaultConfig {
        applicationId = "com.qiqu.kids"
        minSdk = 26
        targetSdk = 34
        versionCode = (appBuild ?: fallbackCode).coerceAtLeast(1)
        versionName = appVer
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    // CI 里用固定签名（见 .github/workflows/android.yml），否则每次构建签名都变、新 APK 只能卸载重装并丢掉存档
    val stableKeystore = System.getenv("QIKI_KEYSTORE")
    if (!stableKeystore.isNullOrEmpty()) {
        // 配了签名却指向一个不存在的文件，以前会悄悄退回安卓默认的调试章：签名换了，
        // 新包装不上旧包，只能卸载重装（星星、贴纸全没），而日志一片绿。宁可红在这行。
        if (!file(stableKeystore).exists()) throw IllegalStateException("QIKI_KEYSTORE 指定的文件不存在：$stableKeystore，拒绝构建（别退回临时签名，那会让新包装不上旧包）")
        // 签名口令以前写死在这个文件里，而本仓库是公开的——任何人 clone 下来都能读到。
        // 现在只从环境变量读（CI 从 Secret QIKI_KEYPASS 注入），读不到就拒绝构建。
        val kp = System.getenv("QIKI_KEYPASS")
        if (kp.isNullOrEmpty()) throw IllegalStateException("缺环境变量 QIKI_KEYPASS：口令不再写进仓库文件，去 Settings → Secrets and variables → Actions 配好再构建，拒绝构建")
        signingConfigs {
            create("stable") {
                storeFile = file(stableKeystore)
                storePassword = kp
                keyAlias = "qiqu"
                keyPassword = kp
            }
        }
        buildTypes.named("debug") {
            signingConfig = signingConfigs.getByName("stable")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

// 网页内容层是唯一内容源：构建时同步进 assets，避免两份拷贝漂移。
// 用 Sync 不用 Copy：Copy 只往里加不往外删，删掉的一条 mp3 或一个 js 会永远赖在 assets 里，
// 本机装的包和 CI 出的包因此不是同一份内容（网页层有回退逻辑，多出来的旧录音反而会被优先播）
val syncWebApp by tasks.registering(Sync::class) {
    val web = rootProject.file("..")
    from(web.resolve("index.html"))
    from(web.resolve("manifest.webmanifest"))
    from(web.resolve("sw.js"))
    from(web.resolve("css")) { into("css") }
    from(web.resolve("js")) { into("js") }
    from(web.resolve("icons")) { into("icons") }
    // 真人录音放 audio/，命名见 audio/README.md；没有文件时网页自动退回系统语音
    from(web.resolve("audio")) {
        into("audio")
        exclude("**/*.md")
    }
    into(project.file("src/main/assets"))
    duplicatesStrategy = DuplicatesStrategy.INCLUDE
}

tasks.named("preBuild") {
    dependsOn(syncWebApp)
}