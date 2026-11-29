plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.qiqu.kids"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.qiqu.kids"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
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
    from(web.resolve("icons")) { into("icons") }
    into(project.file("src/main/assets"))
    duplicatesStrategy = DuplicatesStrategy.INCLUDE
}

tasks.named("preBuild") {
    dependsOn(syncWebApp)
}