// Pyro の Android 版。Web のビルド(../../dist)を gawa (https://github.com/kt3k/gawa) で WebView に出す。
// gawa は、gradle.properties の版のタグを最初のビルドで .gawa/ に clone し、ソースから組み込む
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "pyro-android"

val gawaVersion = providers.gradleProperty("gawaVersion").get()
val gawaDir = file(".gawa/$gawaVersion")
if (!gawaDir.resolve("android/gawa/build.gradle.kts").exists()) {
    gawaDir.deleteRecursively()
    val git = ProcessBuilder(
        "git", "-c", "advice.detachedHead=false", "clone", "--quiet", "--depth", "1", "--branch", "v$gawaVersion", "https://github.com/kt3k/gawa", gawaDir.path,
    ).inheritIO().start()
    check(git.waitFor() == 0) { "could not clone gawa v$gawaVersion" }
}

include(":app")
include(":gawa")
project(":gawa").projectDir = gawaDir.resolve("android/gawa")
