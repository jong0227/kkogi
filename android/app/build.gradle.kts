import java.util.Properties

plugins {
    id("com.android.application")
}

// 서명 정보는 저장소에 올리지 않는 android/key.properties에서 읽는다
val key = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}

// 웹 화면 파일(저장소 맨 위 폴더)을 앱 안으로 복사한다
abstract class CopyWeb : DefaultTask() {
    @get:InputFiles
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val web: ConfigurableFileCollection

    @get:Internal
    abstract val root: DirectoryProperty

    @get:OutputDirectory
    abstract val out: DirectoryProperty

    @TaskAction
    fun run() {
        val dst = out.get().asFile
        dst.deleteRecursively()
        val src = root.get().asFile
        web.files.forEach { it.copyTo(dst.resolve("www").resolve(it.relativeTo(src)), overwrite = true) }
    }
}

val webRoot = rootProject.layout.projectDirectory.dir("..")
val copyWeb = tasks.register<CopyWeb>("copyWeb") {
    root.set(webRoot)
    web.from(listOf("index.html", "data.js", "draw.js", "store.js", "app.js", "update.js").map { webRoot.file(it) })
    web.from(webRoot.dir("img").asFileTree)
}

androidComponents {
    onVariants { it.sources.assets?.addGeneratedSourceDirectory(copyWeb, CopyWeb::out) }
}

android {
    namespace = "com.jong0227.kkogi"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.jong0227.kkogi"
        minSdk = 26
        targetSdk = 36
        versionCode = 14
        versionName = "1.8.2"
    }

    signingConfigs {
        if (key.isNotEmpty()) create("release") {
            storeFile = file(key.getProperty("storeFile"))
            storePassword = key.getProperty("storePassword")
            keyAlias = key.getProperty("keyAlias")
            keyPassword = key.getProperty("keyPassword")
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.findByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    // 라이브러리마다 다른 Kotlin 버전을 하나로 맞춘다
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.core:core:1.15.0")
    implementation("androidx.activity:activity:1.9.3")
    testImplementation("junit:junit:4.13.2")
    testImplementation("com.squareup.okhttp3:mockwebserver:4.12.0")
    testImplementation("org.json:json:20240303")
}
