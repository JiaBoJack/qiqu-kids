plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.qiqu.kids"
    compileSdk = 34

    // 版本号只有一个来源：js/core.js 里的 APP_VER（家长屏底部显示的就是它）。
    // 1.0.NN 直接当 versionCode，省得改了一处忘了另一处，出现「屏幕上写的和装的包不一致」
    val appVer = Regex("""APP_VER = '([\d.]+)'""")
        .find(rootProject.file("../js/core.js").takeIf { it.exists() }?.readText() ?: "")
        ?.groupValues?.get(1) ?: "1.0.0"

    defaultConfig {
        applicationId = "com.qiqu.kids"
        minSdk = 26
        targetSdk = 34
        versionCode = appVer.split(".").last().toIntOrNull() ?: 1
        versionName = appVer
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    // CI 里用固定签名（见 .github/workflows/android.yml），否则每次构建签名都变、新 APK 只能卸载重装并丢掉存档
    val stableKeystore = System.getenv("QIKI_KEYSTORE")
    if (!stableKeystore.isNullOrEmpty() && file(stableKeystore).exists()) {
        signingConfigs {
            create("stable") {
                storeFile = file(stableKeystore)
                storePassword = "qiqu1234"
                keyAlias = "qiqu"
                keyPassword = "qiqu1234"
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

// 网页内容层是唯一内容源：构建时同步进 assets，避免两份拷贝漂移
val syncWebApp by tasks.registering(Copy::class) {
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