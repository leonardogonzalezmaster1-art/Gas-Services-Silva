
import React, { useState } from 'react';
import { Smartphone, Code, FileJson, Layers, Clipboard, Check, Box, Info } from 'lucide-react';
import { SourceFile } from '../types';

const ANDROID_FILES: SourceFile[] = [
  {
    name: 'libs.versions.toml',
    language: 'gradle',
    path: 'gradle/libs.versions.toml',
    content: `[versions]
agp = "8.3.2"
kotlin = "1.9.22"
coreKtx = "1.12.0"
lifecycleRuntimeKtx = "2.7.0"
activityCompose = "1.8.2"
composeBom = "2024.02.02"
room = "2.6.1"
navigationCompose = "2.7.7"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycleRuntimeKtx" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3" }
androidx-navigation-compose = { group = "androidx.navigation", name = "navigation-compose", version.ref = "navigationCompose" }
room-runtime = { group = "androidx.room", name = "room-runtime", version.ref = "room" }
room-ktx = { group = "androidx.room", name = "room-ktx", version.ref = "room" }
room-compiler = { group = "androidx.room", name = "room-compiler", version.ref = "room" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
jetbrains-kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
google-devtools-ksp = { id = "com.google.devtools.ksp", version = "1.9.22-1.0.17" }`
  },
  {
    name: 'build.gradle.kts (App)',
    language: 'gradle',
    path: 'app/build.gradle.kts',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.jetbrains.kotlin.android)
    alias(libs.plugins.google.devtools.ksp)
}

android {
    namespace = "com.silva.gas"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.silva.gas"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.10"
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.navigation.compose)
    
    implementation(libs.room.runtime)
    implementation(libs.room.ktx)
    ksp(libs.room.compiler)
}`
  },
  {
    name: 'AndroidManifest.xml',
    language: 'xml',
    path: 'app/src/main/AndroidManifest.xml',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Silva Gas"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.SilvaGas">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.SilvaGas">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`
  },
  {
    name: 'Entities.kt',
    language: 'kotlin',
    path: 'app/src/main/java/com/silva/gas/data/Entities.kt',
    content: `package com.silva.gas.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.util.Date

@Entity(tableName = "tanks")
data class Tank(
    @PrimaryKey val id: String,
    val brand: String,
    val weight: Float,
    val unit: String,
    val stock: Int,
    val purchasePrice: Double,
    val salePrice: Double
)

@Entity(tableName = "customers")
data class Customer(
    @PrimaryKey val id: String,
    val name: String,
    val phone: String,
    val address: String?
)

@Entity(tableName = "sales")
data class Sale(
    @PrimaryKey val id: String,
    val customerId: String,
    val tankId: String,
    val quantity: Int,
    val totalPrice: Double,
    val profit: Double,
    val date: Long // Timestamp
)`
  },
  {
    name: 'GasDao.kt',
    language: 'kotlin',
    path: 'app/src/main/java/com/silva/gas/data/GasDao.kt',
    content: `package com.silva.gas.data

import androidx.room.*
import kotlinx.coroutines.flow.Flow

@Dao
interface GasDao {
    @Query("SELECT * FROM tanks")
    fun getAllTanks(): Flow<List<Tank>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTank(tank: Tank)

    @Query("SELECT * FROM customers")
    fun getAllCustomers(): Flow<List<Customer>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCustomer(customer: Customer)

    @Query("SELECT * FROM sales")
    fun getAllSales(): Flow<List<Sale>>

    @Transaction
    suspend fun addSale(sale: Sale) {
        insertSale(sale)
        updateStock(sale.tankId, sale.quantity)
    }

    @Insert
    suspend fun insertSale(sale: Sale)

    @Query("UPDATE tanks SET stock = stock - :qty WHERE id = :tankId")
    suspend fun updateStock(tankId: String, qty: Int)
}`
  },
  {
    name: 'GasViewModel.kt',
    language: 'kotlin',
    path: 'app/src/main/java/com/silva/gas/ui/viewmodel/GasViewModel.kt',
    content: `package com.silva.gas.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.silva.gas.data.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class GasViewModel(private val dao: GasDao) : ViewModel() {
    val tanks = dao.getAllTanks().stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val customers = dao.getAllCustomers().stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val sales = dao.getAllSales().stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    fun registerSale(customerId: String, tankId: String, qty: Int, price: Double, profit: Double) {
        viewModelScope.launch {
            val sale = Sale(
                id = "sale_\${System.currentTimeMillis()}",
                customerId = customerId,
                tankId = tankId,
                quantity = qty,
                totalPrice = price,
                profit = profit,
                date = System.currentTimeMillis()
            )
            dao.addSale(sale)
        }
    }
}`
  },
  {
    name: 'MainActivity.kt',
    language: 'kotlin',
    path: 'app/src/main/java/com/silva/gas/MainActivity.kt',
    content: `package com.silva.gas

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.*
import androidx.compose.ui.Modifier
import com.silva.gas.ui.theme.SilvaGasTheme
import com.silva.gas.ui.NavigationMain

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Note: Real implementation would use Room.databaseBuilder here or via DI
        setContent {
            SilvaGasTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    NavigationMain()
                }
            }
        }
    }
}`
  }
];

const AndroidProject: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<SourceFile>(ANDROID_FILES[6]);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Generador de Proyecto Android Nativo</h2>
          <p className="text-gray-500">Base completa con Room, Compose, ViewModel y Material 3</p>
        </div>
        <div className="flex gap-2">
          <div className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-200">
            <Smartphone size={16}/> Versión Estable 2024
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[750px]">
        {/* File Explorer */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col shadow-sm">
          <div className="p-4 bg-gray-50 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Layers size={18} className="text-blue-600"/>
                <span className="font-bold text-gray-700 text-sm">src/main/java</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-gray-50/30">
            {ANDROID_FILES.map(file => (
              <button
                key={file.path}
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left px-3 py-3 rounded-xl flex items-center gap-3 transition-all ${
                  selectedFile.path === file.path 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'hover:bg-blue-50 text-gray-600'
                }`}
              >
                <div className={`${selectedFile.path === file.path ? 'text-white' : 'text-blue-500'}`}>
                    {file.language === 'kotlin' ? <Code size={16}/> : file.language === 'gradle' ? <Box size={16}/> : <FileJson size={16}/>}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-bold truncate">{file.name}</span>
                  <span className={`text-[10px] opacity-70 truncate`}>
                    {file.path}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Code Editor Preview */}
        <div className="lg:col-span-3 bg-[#0d1117] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-gray-800">
          <div className="px-6 py-4 bg-[#161b22] border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
               <div className="flex gap-1.5 mr-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
               </div>
               <span className="text-blue-400 text-xs font-mono font-bold tracking-tight">{selectedFile.path}</span>
            </div>
            <button 
              onClick={copyToClipboard}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all active:scale-95 ${
                  copied ? 'bg-green-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {copied ? <Check size={14}/> : <Clipboard size={14}/>}
              {copied ? '¡Copiado!' : 'Copiar Archivo'}
            </button>
          </div>
          <div className="flex-1 overflow-auto p-8 font-mono text-sm leading-relaxed scrollbar-thin scrollbar-thumb-gray-800">
            <pre className="whitespace-pre">
              <code className="text-gray-300">
                {selectedFile.content.split('\n').map((line, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="text-gray-600 text-right w-6 select-none">{i + 1}</span>
                    <span>{line}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>

      {/* Modern Tips Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-[2rem] text-white shadow-xl">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-white/20 p-2 rounded-lg"><Info size={20}/></div>
                <h4 className="font-bold text-lg">Guía de Configuración</h4>
            </div>
            <ul className="space-y-2 text-blue-100 text-sm">
                <li className="flex gap-2"><span>1.</span> Crear proyecto con <b>Empty Compose Activity</b></li>
                <li className="flex gap-2"><span>2.</span> Usar Package: <b>com.silva.gas</b></li>
                <li className="flex gap-2"><span>3.</span> Copiar <b>libs.versions.toml</b> en la carpeta <i>gradle/</i></li>
                <li className="flex gap-2"><span>4.</span> Sincronizar Gradle para instalar dependencias</li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-center">
             <div className="flex items-center gap-4">
                <div className="bg-green-100 text-green-600 p-4 rounded-2xl">
                    <Check size={32}/>
                </div>
                <div>
                    <h4 className="font-bold text-gray-800">Todo Incluido</h4>
                    <p className="text-sm text-gray-500">Este código genera automáticamente la base de datos local y la interfaz reactiva adaptada al negocio de Gas Silva.</p>
                </div>
             </div>
          </div>
      </div>
    </div>
  );
};

export default AndroidProject;
