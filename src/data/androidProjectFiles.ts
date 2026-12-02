export interface AndroidFile {
  path: string;
  filename: string;
  category: "manifest" | "kotlin" | "gradle" | "resource" | "doc";
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidFile[] = [
  {
    path: "app/src/main/AndroidManifest.xml",
    filename: "AndroidManifest.xml",
    category: "manifest",
    description: "Android manifest specifying camera, torch, call, SMS, audio permissions and intent filters.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools"
    package="com.jarvis.assistant">

    <!-- Voice Recognition & Audio -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <!-- Device Hardware Control: Flashlight & Camera -->
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.flash" android:required="false" />

    <!-- Telephony & Communication: Calls & SMS -->
    <uses-permission android:name="android.permission.CALL_PHONE" />
    <uses-permission android:name="android.permission.SEND_SMS" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />

    <!-- System Status & Wake Lock -->
    <uses-permission android:name="android.permission.BATTERY_STATS" tools:ignore="ProtectedPermissions" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="com.android.alarm.permission.SET_ALARM" />

    <!-- Package Visibility Queries for App Launcher on Android 11+ (API 30+) -->
    <queries>
        <package android:name="com.google.android.youtube" />
        <package android:name="com.whatsapp" />
        <package android:name="com.android.chrome" />
        <package android:name="com.spotify.music" />
        <package android:name="com.instagram.android" />
        <package android:name="com.google.android.apps.maps" />
        <package android:name="com.google.android.calculator" />
        <package android:name="com.google.android.gm" />
        <intent>
            <action android:name="android.intent.action.MAIN" />
        </intent>
    </queries>

    <application
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.JarvisAssistant"
        android:usesCleartextTraffic="true"
        tools:targetApi="34">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:label="@string/app_name"
            android:theme="@style/Theme.JarvisAssistant"
            android:screenOrientation="portrait"
            android:configChanges="orientation|screenSize|keyboardHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>`,
  },
  {
    path: "app/build.gradle.kts",
    filename: "build.gradle.kts (Module :app)",
    category: "gradle",
    description: "App module Gradle script configuring Kotlin, Jetpack Compose, Retrofit, OkHttp, and Material3.",
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.jarvis.assistant"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.jarvis.assistant"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        // Configure Backend / Gemini API URL
        buildConfigField("String", "JARVIS_API_BASE_URL", "\\"https://YOUR_BACKEND_URL/api/\\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    // AndroidX Core & Lifecycle
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)

    // Jetpack Compose & Material 3
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.material.icons.extended)

    // Networking: Retrofit & OkHttp for Gemini JSON API
    implementation("com.squareup.retrofit2:retrofit:2.11.0")
    implementation("com.squareup.retrofit2:converter-gson:2.11.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")

    // Kotlin Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.8.1")

    // CameraX (Optional live camera feed preview)
    implementation("androidx.camera:camera-camera2:1.3.4")
    implementation("androidx.camera:camera-lifecycle:1.3.4")
    implementation("androidx.camera:camera-view:1.3.4")

    // Debugging & Testing
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}`,
  },
  {
    path: "build.gradle.kts",
    filename: "build.gradle.kts (Project)",
    category: "gradle",
    description: "Root Gradle configuration file.",
    content: `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
}`,
  },
  {
    path: "settings.gradle.kts",
    filename: "settings.gradle.kts",
    category: "gradle",
    description: "Gradle repositories and project settings.",
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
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

rootProject.name = "JarvisAssistant"
include(":app")`,
  },
  {
    path: "gradle/libs.versions.toml",
    filename: "libs.versions.toml",
    category: "gradle",
    description: "Version Catalog for modern Gradle dependencies.",
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycleRuntimeKtx = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.11.00"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-compose-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-compose-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-compose-ui-tooling = { group = "androidx.compose.ui", name = "ui-tooling" }
androidx-compose-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-compose-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-compose-material-icons-extended = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-compose-ui-test-manifest = { group = "androidx.compose.ui", name = "ui-test-manifest" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/MainActivity.kt",
    filename: "MainActivity.kt",
    category: "kotlin",
    description: "Main Activity orchestrating Voice UI, Arc Reactor HUD, Hindi Speech Recognizer, Action Dispatcher, and Android Runtime Permissions.",
    content: `package com.jarvis.assistant

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.lifecycleScope
import com.jarvis.assistant.api.JarvisApiClient
import com.jarvis.assistant.api.JarvisRequest
import com.jarvis.assistant.api.JarvisResponse
import com.jarvis.assistant.ui.ArcReactorView
import com.jarvis.assistant.ui.theme.JarvisAssistantTheme
import kotlinx.coroutines.launch

enum class JarvisState {
    IDLE,
    LISTENING,
    THINKING,
    SPEAKING,
    EXECUTING
}

data class MessageLog(
    val sender: String,
    val text: String,
    val action: String? = null,
    val timestamp: Long = System.currentTimeMillis()
)

class MainActivity : ComponentActivity() {

    companion object {
        private const val PERMISSION_REQUEST_CODE = 101
        
        val REQUIRED_PERMISSIONS = arrayOf(
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.CAMERA,
            Manifest.permission.CALL_PHONE,
            Manifest.permission.SEND_SMS,
            Manifest.permission.READ_CONTACTS
        )
    }

    private lateinit var speechManager: JarvisSpeechManager
    private lateinit var actionExecutor: JarvisActionExecutor

    private var assistantState by mutableStateOf(JarvisState.IDLE)
    private var lastRecognizedText by mutableStateOf("")
    private var lastResponseText by mutableStateOf("नमस्ते सर! मैं जार्विस हूँ। बोलिए, मैं क्या मदद करूँ?")
    private var lastActionJson by mutableStateOf<String?>(null)
    private val conversationLogs = mutableStateListOf<MessageLog>()
    private var isFlashlightOn by mutableStateOf(false)
    private var batteryPercentage by mutableStateOf(100)

    // Modern ActivityResult API approach
    private val requestPermissionsLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        handlePermissionsResultMap(permissions)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Initialize Managers
        speechManager = JarvisSpeechManager(this)
        actionExecutor = JarvisActionExecutor(this)

        // Read initial battery
        batteryPercentage = actionExecutor.getBatteryLevel()

        // Check & Request permissions using ActivityCompat
        checkAndRequestPermissions()

        // Setup Speech Listeners
        setupSpeechManager()

        // Welcome greeting in Hindi
        speechManager.speak("नमस्ते सर! जार्विस सिस्टम सक्रिय है।")

        setContent {
            JarvisAssistantTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = Color(0xFF030712)
                ) {
                    JarvisScreen(
                        state = assistantState,
                        recognizedText = lastRecognizedText,
                        responseText = lastResponseText,
                        actionJson = lastActionJson,
                        battery = batteryPercentage,
                        isFlashlightOn = isFlashlightOn,
                        logs = conversationLogs,
                        onMicClick = { toggleListening() },
                        onQuickCommand = { processCommand(it) },
                        onStopSpeaking = { speechManager.stopSpeaking() }
                    )
                }
            }
        }
    }

    /**
     * Checks and requests runtime permissions using ActivityCompat.requestPermissions
     * and ActivityResultContracts for full Android 7.0 - Android 15 compatibility.
     */
    private fun checkAndRequestPermissions() {
        val missingPermissions = REQUIRED_PERMISSIONS.filter { permission ->
            ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED
        }

        if (missingPermissions.isNotEmpty()) {
            // Check if we should show an explanation/rationale to the user
            val shouldShowRationale = missingPermissions.any { permission ->
                ActivityCompat.shouldShowRequestPermissionRationale(this, permission)
            }

            if (shouldShowRationale) {
                Toast.makeText(
                    this,
                    "JARVIS को माइक्रोफ़ोन और हार्डवेयर नियंत्रण के लिए अनुमतियाँ आवश्यक हैं।",
                    Toast.LENGTH_LONG
                ).show()
            }

            // Execute permission request via ActivityCompat
            ActivityCompat.requestPermissions(
                this,
                missingPermissions.toTypedArray(),
                PERMISSION_REQUEST_CODE
            )
        }
    }

    /**
     * Callback for ActivityCompat.requestPermissions results.
     */
    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        
        if (requestCode == PERMISSION_REQUEST_CODE) {
            val resultsMap = permissions.indices.associate { index ->
                permissions[index] to (grantResults.getOrNull(index) == PackageManager.PERMISSION_GRANTED)
            }
            handlePermissionsResultMap(resultsMap)
        }
    }

    private fun handlePermissionsResultMap(permissions: Map<String, Boolean>) {
        val audioGranted = permissions[Manifest.permission.RECORD_AUDIO] ?: false
        val cameraGranted = permissions[Manifest.permission.CAMERA] ?: false
        val callGranted = permissions[Manifest.permission.CALL_PHONE] ?: false
        val smsGranted = permissions[Manifest.permission.SEND_SMS] ?: false

        if (audioGranted) {
            Toast.makeText(this, "JARVIS माइक्रोफ़ोन सक्षम है (Voice Active)।", Toast.LENGTH_SHORT).show()
        } else {
            Toast.makeText(this, "माइक्रोफ़ोन अनुमति अस्वीकृत। आवाज़ पहचान अक्षम है।", Toast.LENGTH_LONG).show()
        }
    }

    private fun setupSpeechManager() {
        speechManager.onStateChanged = { state ->
            assistantState = state
        }
        speechManager.onSpeechRecognized = { text ->
            lastRecognizedText = text
            processCommand(text)
        }
        speechManager.onError = { errorMsg ->
            assistantState = JarvisState.IDLE
            Toast.makeText(this, errorMsg, Toast.LENGTH_SHORT).show()
        }
    }

    private fun toggleListening() {
        if (assistantState == JarvisState.LISTENING) {
            speechManager.stopListening()
            assistantState = JarvisState.IDLE
        } else {
            speechManager.startListeningInHindi()
        }
    }

    private fun processCommand(userText: String) {
        if (userText.isBlank()) return

        assistantState = JarvisState.THINKING
        conversationLogs.add(MessageLog("User", userText))

        lifecycleScope.launch {
            try {
                // Fetch Battery and State
                val currentBattery = actionExecutor.getBatteryLevel()
                batteryPercentage = currentBattery

                // Send request to Gemini JARVIS endpoint
                val request = JarvisRequest(
                    prompt = userText,
                    deviceState = mapOf(
                        "batteryLevel" to currentBattery,
                        "isFlashlightOn" to isFlashlightOn
                    )
                )

                val response: JarvisResponse = JarvisApiClient.service.processCommand(request)
                handleJarvisResponse(response)
            } catch (e: Exception) {
                // Fallback to local action executor if offline or server fails
                val fallbackResponse = actionExecutor.processLocalHindiCommand(userText)
                handleJarvisResponse(fallbackResponse)
            }
        }
    }

    private fun handleJarvisResponse(response: JarvisResponse) {
        lastResponseText = response.responseText
        lastActionJson = response.rawJsonString

        conversationLogs.add(MessageLog("JARVIS", response.responseText, response.action))

        // 1. Speak response in Hindi
        assistantState = JarvisState.SPEAKING
        speechManager.speak(response.responseText) {
            assistantState = JarvisState.IDLE
        }

        // 2. Execute Android Action
        if (response.action != "NONE") {
            assistantState = JarvisState.EXECUTING
            actionExecutor.executeAction(response.action, response.params) { updatedTorchState ->
                if (updatedTorchState != null) {
                    isFlashlightOn = updatedTorchState
                }
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        speechManager.destroy()
        actionExecutor.destroy()
    }
}

@Composable
fun JarvisScreen(
    state: JarvisState,
    recognizedText: String,
    responseText: String,
    actionJson: String?,
    battery: Int,
    isFlashlightOn: Boolean,
    logs: List<MessageLog>,
    onMicClick: () -> Unit,
    onQuickCommand: (String) -> Unit,
    onStopSpeaking: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        // TOP TELEMETRY BAR
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xFF0F172A))
                .padding(horizontal = 14.dp, vertical = 10.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(10.dp)
                        .clip(CircleShape)
                        .background(if (state != JarvisState.IDLE) Color(0xFF00E5FF) else Color(0xFF10B981))
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "JARVIS PROTOCOL v2.5",
                    color = Color(0xFF94A3B8),
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.Bold
                )
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = if (isFlashlightOn) Icons.Default.FlashlightOn else Icons.Default.FlashlightOff,
                    contentDescription = "Torch",
                    tint = if (isFlashlightOn) Color(0xFFFBBF24) else Color(0xFF64748B),
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(12.dp))
                Icon(
                    imageVector = Icons.Default.BatteryChargingFull,
                    contentDescription = "Battery",
                    tint = if (battery > 20) Color(0xFF10B981) else Color(0xFFEF4444),
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text(
                    text = "$battery%",
                    color = Color(0xFFE2E8F0),
                    fontSize = 12.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // CENTER: HOLOGRAPHIC ARC REACTOR CORE
        Box(
            modifier = Modifier
                .size(240.dp)
                .clickable { onMicClick() },
            contentAlignment = Alignment.Center
        ) {
            ArcReactorView(state = state)
        }

        // STATE STATUS BADGE
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = when (state) {
                JarvisState.LISTENING -> Color(0xFFDC2626).copy(alpha = 0.2f)
                JarvisState.THINKING -> Color(0xFFEAB308).copy(alpha = 0.2f)
                JarvisState.SPEAKING -> Color(0xFF00E5FF).copy(alpha = 0.2f)
                JarvisState.EXECUTING -> Color(0xFF8B5CF6).copy(alpha = 0.2f)
                JarvisState.IDLE -> Color(0xFF1E293B)
            },
            border = androidx.compose.foundation.BorderStroke(
                1.dp,
                when (state) {
                    JarvisState.LISTENING -> Color(0xFFEF4444)
                    JarvisState.THINKING -> Color(0xFFFACC15)
                    JarvisState.SPEAKING -> Color(0xFF00E5FF)
                    JarvisState.EXECUTING -> Color(0xFFA78BFA)
                    JarvisState.IDLE -> Color(0xFF334155)
                }
            )
        ) {
            Text(
                text = when (state) {
                    JarvisState.LISTENING -> "● सुन रहा हूँ (LISTENING)..."
                    JarvisState.THINKING -> "⟳ विश्लेषण कर रहा हूँ (ANALYZING)..."
                    JarvisState.SPEAKING -> "▶ बोल रहा हूँ (SPEAKING)..."
                    JarvisState.EXECUTING -> "⚙ निष्पादित कर रहा हूँ (EXECUTING)..."
                    JarvisState.IDLE -> "JARVIS सक्रिय है - टैप करके बोलें"
                },
                color = Color.White,
                fontSize = 13.sp,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)
            )
        }

        Spacer(modifier = Modifier.height(12.dp))

        // HINDI RESPONSE & SPEECH BOX
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFF0B1120))
                .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(16.dp))
                .padding(14.dp)
        ) {
            if (recognizedText.isNotBlank()) {
                Text(
                    text = "आप: \\"$recognizedText\\"",
                    color = Color(0xFF94A3B8),
                    fontSize = 13.sp,
                    fontStyle = androidx.compose.ui.text.font.FontStyle.Italic
                )
                Spacer(modifier = Modifier.height(6.dp))
            }

            Text(
                text = responseText,
                color = Color(0xFFE2E8F0),
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                lineHeight = 22.sp
            )

            if (actionJson != null) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "JSON Action: $actionJson",
                    color = Color(0xFF38BDF8),
                    fontSize = 11.sp,
                    fontFamily = FontFamily.Monospace
                )
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // QUICK VOICE COMMAND CHIPS (HINDI)
        Text(
            text = "त्वरित कमांड (Quick Hindi Voice Commands):",
            color = Color(0xFF64748B),
            fontSize = 11.sp,
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(6.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            QuickChip("🔦 टॉर्च चालू", Modifier.weight(1f)) { onQuickCommand("फ्लैशलाइट चालू करो") }
            QuickChip("🔋 बैटरी प्रतिशत", Modifier.weight(1f)) { onQuickCommand("बैटरी कितनी है?") }
            QuickChip("📷 कैमरा खोलो", Modifier.weight(1f)) { onQuickCommand("कैमरा चालू करो") }
            QuickChip("▶ यूट्यूब", Modifier.weight(1f)) { onQuickCommand("यूट्यूब खोलो") }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // BOTTOM MAIN MIC BUTTON
        val infiniteTransition = rememberInfiniteTransition(label = "pulse")
        val pulseScale by infiniteTransition.animateFloat(
            initialValue = 1f,
            targetValue = if (state == JarvisState.LISTENING) 1.25f else 1f,
            animationSpec = infiniteRepeatable(
                animation = tween(800, easing = FastOutSlowInEasing),
                repeatMode = RepeatMode.Reverse
            ),
            label = "pulseScale"
        )

        IconButton(
            onClick = onMicClick,
            modifier = Modifier
                .size(72.dp)
                .scale(pulseScale)
                .clip(CircleShape)
                .background(
                    Brush.radialGradient(
                        colors = if (state == JarvisState.LISTENING)
                            listOf(Color(0xFFEF4444), Color(0xFF991B1B))
                        else
                            listOf(Color(0xFF00E5FF), Color(0xFF0284C7))
                    )
                )
        ) {
            Icon(
                imageVector = if (state == JarvisState.LISTENING) Icons.Default.MicOff else Icons.Default.Mic,
                contentDescription = "Microphone",
                tint = Color.White,
                modifier = Modifier.size(36.dp)
            )
        }
    }
}

@Composable
fun QuickChip(label: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(8.dp),
        color = Color(0xFF1E293B),
        modifier = modifier.clickable { onClick() }
    ) {
        Text(
            text = label,
            color = Color(0xFFCBD5E1),
            fontSize = 11.sp,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(vertical = 6.dp, horizontal = 4.dp),
            maxLines = 1
        )
    }
}`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/JarvisSpeechManager.kt",
    filename: "JarvisSpeechManager.kt",
    category: "kotlin",
    description: "Android SpeechRecognizer configured for Hindi (hi-IN) and TextToSpeech engine with Hindi voice synthesis.",
    content: `package com.jarvis.assistant

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale

class JarvisSpeechManager(private val context: Context) : TextToSpeech.OnInitListener {

    private var speechRecognizer: SpeechRecognizer? = null
    private var textToSpeech: TextToSpeech? = null
    private var isTtsReady = false

    var onStateChanged: ((JarvisState) -> Unit)? = null
    var onSpeechRecognized: ((String) -> Unit)? = null
    var onError: ((String) -> Unit)? = null

    init {
        initSpeechRecognizer()
        textToSpeech = TextToSpeech(context, this)
    }

    private fun initSpeechRecognizer() {
        if (SpeechRecognizer.isRecognitionAvailable(context)) {
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(context).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        onStateChanged?.invoke(JarvisState.LISTENING)
                    }

                    override fun onBeginningOfSpeech() {
                        onStateChanged?.invoke(JarvisState.LISTENING)
                    }

                    override fun onRmsChanged(rmsdB: Float) {
                        // Can be hooked to audio visualizer waveform
                    }

                    override fun onBufferReceived(buffer: ByteArray?) {}

                    override fun onEndOfSpeech() {
                        onStateChanged?.invoke(JarvisState.THINKING)
                    }

                    override fun onError(error: Int) {
                        val message = when (error) {
                            SpeechRecognizer.ERROR_NO_MATCH -> "आवाज़ समझ नहीं आई, कृपया पुनः बोलें।"
                            SpeechRecognizer.ERROR_AUDIO -> "ऑडियो रिकॉर्डिंग त्रुटि।"
                            SpeechRecognizer.ERROR_NETWORK -> "इंटरनेट कनेक्शन की जांच करें।"
                            else -> "त्रुटि कोड: $error"
                        }
                        onError?.invoke(message)
                    }

                    override fun onResults(results: Bundle?) {
                        val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val text = matches?.firstOrNull() ?: ""
                        if (text.isNotBlank()) {
                            onSpeechRecognized?.invoke(text)
                        } else {
                            onStateChanged?.invoke(JarvisState.IDLE)
                        }
                    }

                    override fun onPartialResults(partialResults: Bundle?) {}
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
            }
        }
    }

    fun startListeningInHindi() {
        if (speechRecognizer == null) {
            initSpeechRecognizer()
        }

        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, "hi-IN")
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, "hi-IN")
            putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, false)
            putExtra(RecognizerIntent.EXTRA_PROMPT, "JARVIS आपकी बात सुन रहा है...")
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
        }

        try {
            speechRecognizer?.startListening(intent)
            onStateChanged?.invoke(JarvisState.LISTENING)
        } catch (e: Exception) {
            onError?.invoke("माइक्रोफ़ोन प्रारंभ करने में त्रुटि: \${e.message}")
        }
    }

    fun stopListening() {
        speechRecognizer?.stopListening()
        onStateChanged?.invoke(JarvisState.IDLE)
    }

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            // Set Hindi Locale
            val hindiLocale = Locale("hi", "IN")
            val result = textToSpeech?.setLanguage(hindiLocale)
            if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                // Fallback to default
                textToSpeech?.setLanguage(Locale.getDefault())
            }
            textToSpeech?.setPitch(1.0f)
            textToSpeech?.setSpeechRate(0.95f)
            isTtsReady = true
        }
    }

    fun speak(text: String, onComplete: (() -> Unit)? = null) {
        if (!isTtsReady || textToSpeech == null) return

        val utteranceId = "JARVIS_TTS_\${System.currentTimeMillis()}"
        textToSpeech?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) {}
            override fun onDone(utteranceId: String?) {
                onComplete?.invoke()
            }
            override fun onError(utteranceId: String?) {
                onComplete?.invoke()
            }
        })

        textToSpeech?.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId)
    }

    fun stopSpeaking() {
        textToSpeech?.stop()
    }

    fun destroy() {
        speechRecognizer?.destroy()
        textToSpeech?.stop()
        textToSpeech?.shutdown()
    }
}`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/JarvisActionExecutor.kt",
    filename: "JarvisActionExecutor.kt",
    category: "kotlin",
    description: "Android system action executor: CameraManager Flashlight, Phone Call intent, SMS Manager, App launcher, Camera trigger, and Battery status queries.",
    content: `package com.jarvis.assistant

import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.hardware.camera2.CameraAccessException
import android.hardware.camera2.CameraManager
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.provider.AlarmClock
import android.provider.MediaStore
import android.telephony.SmsManager
import android.widget.Toast
import com.jarvis.assistant.api.JarvisResponse

class JarvisActionExecutor(private val context: Context) {

    private val cameraManager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
    private var cameraId: String? = null
    private var isTorchOn = false

    init {
        try {
            cameraId = cameraManager.cameraIdList.firstOrNull()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    /**
     * Executes parsed Android Actions returned in the JSON payload
     */
    fun executeAction(action: String, params: Map<String, Any?>?, onTorchChanged: ((Boolean) -> Unit)? = null) {
        when (action) {
            "FLASHLIGHT_ON" -> {
                setFlashlight(true)
                onTorchChanged?.invoke(true)
            }
            "FLASHLIGHT_OFF" -> {
                setFlashlight(false)
                onTorchChanged?.invoke(false)
            }
            "MAKE_CALL" -> {
                val phoneNumber = params?.get("phone_number") as? String
                makePhoneCall(phoneNumber ?: "")
            }
            "SEND_SMS" -> {
                val phoneNumber = params?.get("phone_number") as? String ?: ""
                val message = params?.get("message") as? String ?: ""
                sendSms(phoneNumber, message)
            }
            "OPEN_APP", "LAUNCH_APP" -> {
                val appName = (params?.get("app_name") as? String) ?: ""
                val packageName = (params?.get("package_name") as? String) 
                    ?: (params?.get("package") as? String)
                openApp(appName, packageName)
            }
            "OPEN_CAMERA" -> {
                val facing = params?.get("camera_facing") as? String ?: "back"
                openCamera(facing)
            }
            "SEARCH_WEB" -> {
                val query = params?.get("query") as? String ?: ""
                searchWeb(query)
            }
            "SET_ALARM" -> {
                val time = params?.get("time") as? String ?: "07:00"
                setAlarm(time)
            }
            "GET_BATTERY_STATUS" -> {
                // Battery is read and reported back in Hindi
            }
        }
    }

    /**
     * Controls Hardware Torch / Flashlight via CameraManager
     */
    fun setFlashlight(enable: Boolean) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && cameraId != null) {
                cameraManager.setTorchMode(cameraId!!, enable)
                isTorchOn = enable
            }
        } catch (e: CameraAccessException) {
            Toast.makeText(context, "फ्लैशलाइट त्रुटि: \${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * Initiates Phone Call Intent
     */
    fun makePhoneCall(phoneNumber: String) {
        val cleanNumber = phoneNumber.replace("[^0-9+]".toRegex(), "")
        val intent = if (cleanNumber.isNotBlank()) {
            Intent(Intent.ACTION_CALL, Uri.parse("tel:$cleanNumber"))
        } else {
            Intent(Intent.ACTION_DIAL)
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        try {
            context.startActivity(intent)
        } catch (e: Exception) {
            // Fallback to Dial pad if CALL_PHONE permission not granted
            val dialIntent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:$cleanNumber")).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(dialIntent)
        }
    }

    /**
     * Sends SMS or opens SMS composer
     */
    fun sendSms(phoneNumber: String, message: String) {
        try {
            if (phoneNumber.isNotBlank() && message.isNotBlank()) {
                val smsManager: SmsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    context.getSystemService(SmsManager::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    SmsManager.getDefault()
                }
                smsManager.sendTextMessage(phoneNumber, null, message, null, null)
                Toast.makeText(context, "मैसेज भेजा गया!", Toast.LENGTH_SHORT).show()
            } else {
                val uri = Uri.parse("smsto:$phoneNumber")
                val intent = Intent(Intent.ACTION_SENDTO, uri).apply {
                    putExtra("sms_body", message)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            }
        } catch (e: Exception) {
            val uri = Uri.parse("smsto:$phoneNumber")
            val intent = Intent(Intent.ACTION_SENDTO, uri).apply {
                putExtra("sms_body", message)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    /**
     * Launches an Android app directly by its package name.
     * Checks if the application is installed on the device.
     */
    fun launchAppByPackage(packageName: String, context: Context = this.context): Boolean {
        val pm = context.packageManager
        return try {
            // यह चेक करता है कि ऐप इंस्टॉल है या नहीं
            val intent = pm.getLaunchIntentForPackage(packageName)
            if (intent != null) {
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                true
            } else {
                // अगर ऐप नहीं है, तो यूजर को बताएं
                println("ऐप इंस्टॉल नहीं है: $packageName")
                Toast.makeText(context, "ऐप इंस्टॉल नहीं है: $packageName", Toast.LENGTH_SHORT).show()
                false
            }
        } catch (e: Exception) {
            println("ऐप खोलने में समस्या आई: \${e.message}")
            Toast.makeText(context, "ऐप खोलने में समस्या आई: \${e.message}", Toast.LENGTH_SHORT).show()
            false
        }
    }

    /**
     * Launches external apps by package name or common app ID
     */
    fun openApp(appName: String, customPackage: String?) {
        val packageMap = mapOf(
            "youtube" to "com.google.android.youtube",
            "whatsapp" to "com.whatsapp",
            "chrome" to "com.android.chrome",
            "spotify" to "com.spotify.music",
            "instagram" to "com.instagram.android",
            "maps" to "com.google.android.apps.maps",
            "calculator" to "com.google.android.calculator",
            "gmail" to "com.google.android.gm",
            "settings" to "com.android.settings"
        )

        val targetPackage = customPackage ?: packageMap[appName.lowercase()]

        if (!targetPackage.isNullOrBlank()) {
            val launched = launchAppByPackage(targetPackage, context)
            if (launched) return
        }

        // Fallback: search Play Store if app is not installed
        try {
            val playStoreIntent = Intent(Intent.ACTION_VIEW, Uri.parse("market://search?q=$appName")).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(playStoreIntent)
        } catch (e: Exception) {
            Toast.makeText(context, "$appName ऐप नहीं मिला", Toast.LENGTH_SHORT).show()
        }
    }

    /**
     * Launches Camera app with optional facing parameter
     */
    fun openCamera(facing: String = "back") {
        val intent = Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
            if (facing == "front") {
                putExtra("android.intent.extras.CAMERA_FACING", 1)
                putExtra("android.intent.extra.USE_FRONT_CAMERA", true)
            }
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        if (intent.resolveActivity(context.packageManager) != null) {
            context.startActivity(intent)
        }
    }

    /**
     * Reads current Battery Percentage from BatteryManager
     */
    fun getBatteryLevel(): Int {
        val intent = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
        val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
        return if (level >= 0 && scale > 0) {
            ((level / scale.toFloat()) * 100).toInt()
        } else {
            85
        }
    }

    /**
     * Performs Google Search intent
     */
    fun searchWeb(query: String) {
        val intent = Intent(Intent.ACTION_WEB_SEARCH).apply {
            putExtra("query", query)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    /**
     * Sets alarm intent
     */
    fun setAlarm(time: String) {
        val parts = time.split(":")
        val hour = parts.getOrNull(0)?.toIntOrNull() ?: 7
        val minute = parts.getOrNull(1)?.filter { it.isDigit() }?.toIntOrNull() ?: 0

        val intent = Intent(AlarmClock.ACTION_SET_ALARM).apply {
            putExtra(AlarmClock.EXTRA_HOUR, hour)
            putExtra(AlarmClock.EXTRA_MINUTES, minute)
            putExtra(AlarmClock.EXTRA_MESSAGE, "JARVIS Alarm")
            putExtra(AlarmClock.EXTRA_SKIP_UI, true)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    }

    /**
     * Local offline fallback rules in case of network unavailability
     */
    fun processLocalHindiCommand(cmd: String): JarvisResponse {
        val p = cmd.lowercase().trim()
        val battery = getBatteryLevel()

        return when {
            p.contains("फ्लैशलाइट चालू") || p.contains("flashlight on") || p.contains("टॉर्च जलाओ") -> {
                JarvisResponse(
                    responseText = "हाँ सर, मैंने फ्लैशलाइट चालू कर दी है।",
                    action = "FLASHLIGHT_ON",
                    params = emptyMap(),
                    rawJsonString = "{\\"action\\":\\"FLASHLIGHT_ON\\"}"
                )
            }
            p.contains("फ्लैशलाइट बंद") || p.contains("flashlight off") || p.contains("टॉर्च बंद") -> {
                JarvisResponse(
                    responseText = "जी सर, फ्लैशलाइट बंद कर दी गई है।",
                    action = "FLASHLIGHT_OFF",
                    params = emptyMap(),
                    rawJsonString = "{\\"action\\":\\"FLASHLIGHT_OFF\\"}"
                )
            }
            p.contains("बैटरी") || p.contains("battery") -> {
                JarvisResponse(
                    responseText = "सर, आपके फोन की बैटरी $battery प्रतिशत है।",
                    action = "GET_BATTERY_STATUS",
                    params = emptyMap(),
                    rawJsonString = "{\\"action\\":\\"GET_BATTERY_STATUS\\",\\"battery\\":$battery}"
                )
            }
            p.contains("यूट्यूब") || p.contains("youtube") -> {
                JarvisResponse(
                    responseText = "जी सर, यूट्यूब खोला जा रहा है।",
                    action = "OPEN_APP",
                    params = mapOf("app_name" to "youtube"),
                    rawJsonString = "{\\"action\\":\\"OPEN_APP\\",\\"app_name\\":\\"youtube\\"}"
                )
            }
            p.contains("कैमरा") || p.contains("camera") -> {
                JarvisResponse(
                    responseText = "जी सर, कैमरा खोला जा रहा है।",
                    action = "OPEN_CAMERA",
                    params = mapOf("camera_facing" to "back"),
                    rawJsonString = "{\\"action\\":\\"OPEN_CAMERA\\"}"
                )
            }
            else -> {
                JarvisResponse(
                    responseText = "नमस्ते सर, मैं आपका आदेश समझ गया हूँ।",
                    action = "NONE",
                    params = emptyMap(),
                    rawJsonString = "{\\"action\\":\\"NONE\\"}"
                )
            }
        }
    }

    fun destroy() {
        if (isTorchOn) {
            setFlashlight(false)
        }
    }
}`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/api/JarvisModels.kt",
    filename: "JarvisModels.kt",
    category: "kotlin",
    description: "Kotlin Data Classes for JSON Serialization with Gemini API and Android Action Schema.",
    content: `package com.jarvis.assistant.api

import com.google.gson.annotations.SerializedName

data class JarvisRequest(
    @SerializedName("prompt")
    val prompt: String,
    @SerializedName("deviceState")
    val deviceState: Map<String, Any>? = null,
    @SerializedName("history")
    val history: List<Map<String, String>>? = null
)

data class JarvisResponse(
    @SerializedName("response_text")
    val responseText: String,
    @SerializedName("action")
    val action: String = "NONE",
    @SerializedName("params")
    val params: Map<String, Any?>? = null,
    @SerializedName("intent")
    val intent: String? = null,
    @SerializedName("confidence")
    val confidence: Double? = 1.0,
    var rawJsonString: String? = null
)`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/api/JarvisApiService.kt",
    filename: "JarvisApiService.kt",
    category: "kotlin",
    description: "Retrofit interface & OkHttpClient configuration for JARVIS AI Backend communication.",
    content: `package com.jarvis.assistant.api

import com.jarvis.assistant.BuildConfig
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.Body
import retrofit2.http.POST
import java.util.concurrent.TimeUnit

interface JarvisApiService {
    @POST("jarvis/process")
    suspend fun processCommand(@Body request: JarvisRequest): JarvisResponse
}

object JarvisApiClient {
    // Configurable base URL: Points to your hosted AI Studio / Cloud Run backend URL
    private val BASE_URL = BuildConfig.JARVIS_API_BASE_URL.ifBlank { "https://YOUR_BACKEND_URL/api/" }

    private val okHttpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(20, TimeUnit.SECONDS)
        .addInterceptor(HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        })
        .build()

    val service: JarvisApiService by lazy {
        Retrofit.Builder()
            .baseUrl(BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
            .create(JarvisApiService::class.java)
    }
}`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/ui/ArcReactorView.kt",
    filename: "ArcReactorView.kt",
    category: "kotlin",
    description: "Custom Jetpack Compose Canvas rendering the rotating Iron Man Arc Reactor with energy core and pulsing rings.",
    content: `package com.jarvis.assistant.ui

import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import com.jarvis.assistant.JarvisState
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun ArcReactorView(
    state: JarvisState,
    modifier: Modifier = Modifier
) {
    val infiniteTransition = rememberInfiniteTransition(label = "arc_reactor")

    // Outer ring clockwise rotation
    val outerRotation by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(if (state == JarvisState.THINKING) 3000 else 12000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "outer_rot"
    )

    // Inner ring counter-clockwise rotation
    val innerRotation by infiniteTransition.animateFloat(
        initialValue = 360f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            animation = tween(if (state == JarvisState.THINKING) 2000 else 8000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "inner_rot"
    )

    // Core pulsing scale
    val corePulse by infiniteTransition.animateFloat(
        initialValue = 0.85f,
        targetValue = if (state == JarvisState.LISTENING || state == JarvisState.SPEAKING) 1.25f else 1.05f,
        animationSpec = infiniteRepeatable(
            animation = tween(if (state == JarvisState.LISTENING) 600 else 1400, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "core_pulse"
    )

    val primaryColor = when (state) {
        JarvisState.LISTENING -> Color(0xFFEF4444)
        JarvisState.THINKING -> Color(0xFFFACC15)
        JarvisState.SPEAKING -> Color(0xFF00E5FF)
        JarvisState.EXECUTING -> Color(0xFFA78BFA)
        JarvisState.IDLE -> Color(0xFF00E5FF)
    }

    Canvas(modifier = modifier.fillMaxSize()) {
        val center = Offset(size.width / 2f, size.height / 2f)
        val radius = size.minDimension / 2f * 0.9f

        // 1. Draw glowing background aura
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(primaryColor.copy(alpha = 0.35f * corePulse), Color.Transparent),
                center = center,
                radius = radius * 1.2f
            ),
            radius = radius * 1.2f,
            center = center
        )

        // 2. Outer Static Track
        drawCircle(
            color = primaryColor.copy(alpha = 0.2f),
            radius = radius,
            center = center,
            style = Stroke(width = 3.dp.toPx())
        )

        // 3. Outer Rotating segmented ring (12 segments)
        rotate(outerRotation, pivot = center) {
            val numSegments = 10
            for (i in 0 until numSegments) {
                val startAngle = i * (360f / numSegments)
                drawArc(
                    color = primaryColor.copy(alpha = 0.8f),
                    startAngle = startAngle,
                    sweepAngle = 20f,
                    useCenter = false,
                    topLeft = Offset(center.x - radius, center.y - radius),
                    size = androidx.compose.ui.geometry.Size(radius * 2, radius * 2),
                    style = Stroke(width = 6.dp.toPx(), cap = StrokeCap.Round)
                )
            }
        }

        // 4. Middle Rotating Gear (Inner ring)
        val midRadius = radius * 0.7f
        rotate(innerRotation, pivot = center) {
            val numNodes = 8
            for (i in 0 until numNodes) {
                val angle = Math.toRadians((i * (360.0 / numNodes)))
                val nodeX = center.x + (midRadius * cos(angle)).toFloat()
                val nodeY = center.y + (midRadius * sin(angle)).toFloat()

                drawCircle(
                    color = primaryColor,
                    radius = 4.dp.toPx(),
                    center = Offset(nodeX, nodeY)
                )
            }

            drawCircle(
                color = primaryColor.copy(alpha = 0.4f),
                radius = midRadius,
                center = center,
                style = Stroke(
                    width = 2.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(15f, 15f), 0f)
                )
            )
        }

        // 5. Central Glowing Arc Reactor Core
        val coreRadius = radius * 0.4f * corePulse
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color.White, primaryColor, primaryColor.copy(alpha = 0.3f)),
                center = center,
                radius = coreRadius
            ),
            radius = coreRadius,
            center = center
        )

        // 6. Core Inner Triangle / Geometric Shape
        val triRadius = coreRadius * 0.6f
        val path = Path().apply {
            for (i in 0 until 3) {
                val angle = Math.toRadians((i * 120.0 - 90.0) + outerRotation * 0.5)
                val x = center.x + (triRadius * cos(angle)).toFloat()
                val y = center.y + (triRadius * sin(angle)).toFloat()
                if (i == 0) moveTo(x, y) else lineTo(x, y)
            }
            close()
        }
        drawPath(
            path = path,
            color = Color.White.copy(alpha = 0.9f),
            style = Stroke(width = 2.5.dp.toPx())
        )
    }
}`,
  },
  {
    path: "app/src/main/java/com/jarvis/assistant/ui/theme/Theme.kt",
    filename: "Theme.kt",
    category: "kotlin",
    description: "Jetpack Compose Dark Sci-Fi Theme and styling setup for JARVIS.",
    content: `package com.jarvis.assistant.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme = darkColorScheme(
    primary = Color(0xFF00E5FF),
    secondary = Color(0xFF38BDF8),
    tertiary = Color(0xFF818CF8),
    background = Color(0xFF030712),
    surface = Color(0xFF0F172A),
    onPrimary = Color.Black,
    onSecondary = Color.Black,
    onBackground = Color(0xFFE2E8F0),
    onSurface = Color(0xFFE2E8F0),
)

@Composable
fun JarvisAssistantTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = DarkColorScheme,
        content = content
    )
}`,
  },
  {
    path: "app/src/main/res/values/strings.xml",
    filename: "strings.xml",
    category: "resource",
    description: "Android string resources in Hindi and English.",
    content: `<resources>
    <string name="app_name">JARVIS AI</string>
    <string name="listening">सुन रहा हूँ...</string>
    <string name="thinking">विश्लेषण कर रहा हूँ...</string>
    <string name="speaking">उत्तर दे रहा हूँ...</string>
</resources>`,
  },
  {
    path: "Android_Setup_Guide.md",
    filename: "Android_Setup_Guide.md",
    category: "doc",
    description: "Comprehensive step-by-step setup guide for building, running, and testing JARVIS on Android Studio.",
    content: `# 🚀 JARVIS Android AI Assistant - Setup Guide

This is a production-grade Android Voice Assistant application named **JARVIS** that speaks **Hindi by default**, executes real hardware and system actions (Flashlight, Phone Calls, SMS, Camera, Apps, Battery Status), and is powered by **Gemini 3.7 Flash** with structured JSON Android action protocols.

---

## 🛠️ Step-by-Step Android Studio Setup

### 1. Requirements
- **Android Studio**: Ladybug / Iguana / Hedgehog / Giraffe (2023.1+)
- **JDK**: Java 17 or higher
- **Android SDK**: Compile SDK 35, Min SDK 24 (Android 7.0+)
- **Device / Emulator**: Physical Android phone recommended for Camera, Flashlight, and Phone Calls.

### 2. Project Directory Structure
Create or copy the files in standard Android Studio project layout:
\`\`\`
JarvisAssistant/
├── app/
│   ├── build.gradle.kts
│   └── src/
│       └── main/
│           ├── AndroidManifest.xml
│           ├── java/com/jarvis/assistant/
│           │   ├── MainActivity.kt
│           │   ├── JarvisSpeechManager.kt
│           │   ├── JarvisActionExecutor.kt
│           │   ├── api/
│           │   │   ├── JarvisApiService.kt
│           │   │   └── JarvisModels.kt
│           │   └── ui/
│           │       ├── ArcReactorView.kt
│           │       └── theme/Theme.kt
│           └── res/
│               └── values/strings.xml
├── build.gradle.kts
├── settings.gradle.kts
└── gradle/libs.versions.toml
\`\`\`

### 3. Backend API URL Setup
In \`app/build.gradle.kts\`, set the backend URL pointing to this hosted AI Studio backend:
\`\`\`kotlin
buildConfigField("String", "JARVIS_API_BASE_URL", "\\"https://YOUR_BACKEND_URL/api/\\"")
\`\`\`

### 4. Permissions on Android 13/14/15
When opening the app for the first time, grant the requested runtime permissions:
- **Audio Recording**: For Hindi voice commands
- **Camera**: For torch / flashlight toggling and camera opening
- **Phone Calls**: For direct calling
- **SMS**: For sending messages

---

## 🗣️ Supported Hindi Voice Commands

| Hindi Command (बोलें) | Action Executed |
| :--- | :--- |
| **"फ्लैशलाइट चालू करो"** / "टॉर्च जलाओ" | Turns ON hardware flashlight |
| **"फ्लैशलाइट बंद करो"** / "टॉर्च बंद करो" | Turns OFF hardware flashlight |
| **"मम्मी को कॉल लगाओ"** / "9876543210 पर फोन करो" | Initiates phone call |
| **"रोहन को मैसेज भेजो कि मैं आ रहा हूँ"** | Sends SMS |
| **"यूट्यूब खोलो"** / "व्हाट्सएप चालू करो" | Launches Android app |
| **"कैमरा खोलो"** / "सेल्फी कैमरा खोलो" | Opens Camera |
| **"बैटरी कितनी बची है?"** | Speaks exact battery percentage |
| **"आज कौन सी तारीख और समय है?"** | Tells date and time in Hindi |
| **"भारत का प्रधानमंत्री कौन है?"** | Answers any question via Gemini AI |

---

## ⚡ Android Action JSON Protocol
The backend returns structured responses:
\`\`\`json
{
  "response_text": "हाँ सर, फ्लैशलाइट चालू कर दी गई है।",
  "action": "FLASHLIGHT_ON",
  "params": {},
  "intent": "FLASHLIGHT_CONTROL",
  "confidence": 0.98
}
\`\`\`
`,
  },
];
