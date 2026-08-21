// Central State Management for Inno Setup Script Studio
function getDefaultInnoState() {
  return {
    setup: {
      appName: "برنامجي الرائع",
      appVersion: "1.0.0",
      appVerName: "",
      appPublisher: "شركتي أو اسم المطور",
      appPublisherURL: "https://example.com",
      appSupportURL: "https://example.com/support",
      appUpdatesURL: "https://example.com/updates",
      appCopyright: "Copyright (C) 2026 MyCompany",
      appId: "{{A1B2C3D4-E5F6-4789-ABCD-1234567890AB}}",
      
      // Paths & Directories
      defaultDirName: "{autopf}\\{#MyAppName}",
      defaultGroupName: "{#MyAppName}",
      disableProgramGroupPage: "yes",
      disableDirPage: "no",
      disableReadyPage: "no",
      disableFinishedPage: "no",
      disableWelcomePage: "no",
      allowNoIcons: "yes",
      
      // Architecture & Security
      privilegesRequired: "admin",
      privilegesRequiredOverridesAllowed: "dialog",
      architecturesAllowed: "x64compatible",
      architecturesInstallIn64BitMode: "x64compatible",
      
      // Compression
      compression: "lzma2/ultra64",
      solidCompression: "yes",
      compressionThreads: "auto",
      
      // Output
      outputDir: "F:\\InnoSetupStudio\\output",
      outputBaseFilename: "MyProgram_Setup_v1.0",
      setupIconFile: "",
      
      // Wizard Look & Feel
      wizardStyle: "modern",
      wizardSizePercent: "100,100",
      wizardImageFile: "",
      wizardSmallImageFile: "",
      
      // Files & Docs
      licenseFile: "",
      infoBeforeFile: "",
      infoAfterFile: "",
      
      // Uninstaller
      uninstallDisplayName: "{#MyAppName}",
      uninstallDisplayIcon: "{app}\\{#MyAppExeName}",
      createUninstallRegKey: "yes",
      
      // Application Management
      closeApplications: "yes",
      restartApplications: "yes",
      setupMutex: "MyProgram_Running_Mutex",
      
      // Advanced & Signing
      signTool: "",
      signedUninstaller: "no",
      password: "",
      encryption: "no",
      minVersion: "6.1sp1", // Windows 7 SP1+
      
      // Version Info
      versionInfoVersion: "1.0.0.0",
      versionInfoCompany: "MyCompany",
      versionInfoDescription: "Setup Installer",
      versionInfoCopyright: "Copyright (C) 2026",
      versionInfoProductName: "MyProgram",
      versionInfoProductVersion: "1.0.0"
    },
    
    mainExeName: "MyProgram.exe",
    mainExeSource: "",
    
    files: [],
    dirs: [],
    icons: [
      {
        id: "icon_1",
        name: "{autoprograms}\\{#MyAppName}",
        filename: "{app}\\{#MyAppExeName}",
        parameters: "",
        workingDir: "{app}",
        iconFilename: "",
        comment: "تشغيل التطبيق",
        flags: ["createonlyiffileexists"],
        tasks: []
      },
      {
        id: "icon_2",
        name: "{autodesktop}\\{#MyAppName}",
        filename: "{app}\\{#MyAppExeName}",
        parameters: "",
        workingDir: "{app}",
        iconFilename: "",
        comment: "اختصار سطح المكتب",
        flags: ["createonlyiffileexists"],
        tasks: ["desktopicon"]
      }
    ],
    tasks: [
      {
        id: "task_1",
        name: "desktopicon",
        description: "{cm:CreateDesktopIcon}",
        groupDescription: "",
        flags: ["unchecked"],
        components: []
      },
      {
        id: "task_2",
        name: "startupicon",
        description: "تشغيل البرنامج تلقائياً مع بدء تشغيل ويندوز",
        groupDescription: "",
        flags: ["unchecked"],
        components: []
      }
    ],
    types: [
      { id: "type_1", name: "full", description: "تثبيت كامل (كامل الميزات)", flags: ["isdefault"] },
      { id: "type_2", name: "compact", description: "تثبيت مدمج (الملفات الأساسية)", flags: [] },
      { id: "type_3", name: "custom", description: "تثبيت مخصص", flags: ["custom"] }
    ],
    components: [
      {
        id: "comp_1",
        name: "main",
        description: "الملفات الأساسية للتطبيق",
        types: ["full", "compact", "custom"],
        flags: ["fixed"],
        extraDiskSpaceRequired: 0
      },
      {
        id: "comp_2",
        name: "plugins",
        description: "الإضافات والملحقات الاختيارية",
        types: ["full"],
        flags: [],
        extraDiskSpaceRequired: 10485760
      }
    ],
    registry: [
      {
        id: "reg_1",
        root: "HKCU",
        subkey: "Software\\{#MyAppPublisher}\\{#MyAppName}",
        valueType: "string",
        valueName: "InstallPath",
        valueData: "{app}",
        flags: ["uninsdeletekey"],
        tasks: [],
        components: []
      }
    ],
    ini: [],
    run: [
      {
        id: "run_1",
        filename: "{app}\\{#MyAppExeName}",
        description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}",
        parameters: "",
        workingDir: "{app}",
        statusMsg: "جاري تشغيل البرنامج...",
        flags: ["postinstall", "nowait", "skipifsilent"],
        tasks: [],
        components: []
      }
    ],
    uninstallRun: [],
    languages: [
      { id: "lang_ar", name: "arabic", messagesFile: "compiler:Languages\\Arabic.isl", isDefault: true },
      { id: "lang_en", name: "english", messagesFile: "compiler:Default.isl", isDefault: false }
    ],
    customMessages: [
      { id: "cm_1", name: "CreateDesktopIcon", lang: "arabic", value: "إنشاء أيقونة على &سطح المكتب" },
      { id: "cm_2", name: "CreateDesktopIcon", lang: "english", value: "Create a &desktop icon" },
      { id: "cm_3", name: "LaunchProgram", lang: "arabic", value: "تشغيل %1 الآن" },
      { id: "cm_4", name: "LaunchProgram", lang: "english", value: "Launch %1" }
    ],
    pascalCode: `// Pascal Script Engine ([Code] Section)
// اكتب أو أضف أكواد Pascal المخصصة هنا

function InitializeSetup(): Boolean;
begin
  Result := True;
  // Log('مرحباً بك في معالج التثبيت');
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    // تنفيذ عمليات بعد التثبيت مباشرة
  end;
end;
`
  };
}

window.InnoState = getDefaultInnoState();

window.InnoStateReset = function() {
  const fresh = getDefaultInnoState();
  Object.keys(fresh).forEach(k => {
    window.InnoState[k] = fresh[k];
  });
};

window.InnoStateLoad = function(data) {
  if (!data) return;
  if (data.setup) window.InnoState.setup = Object.assign({}, window.InnoState.setup, data.setup);
  if (data.mainExeName !== undefined) window.InnoState.mainExeName = data.mainExeName;
  if (data.mainExeSource !== undefined) window.InnoState.mainExeSource = data.mainExeSource;
  if (Array.isArray(data.files)) window.InnoState.files = data.files;
  if (Array.isArray(data.dirs)) window.InnoState.dirs = data.dirs;
  if (Array.isArray(data.icons)) window.InnoState.icons = data.icons;
  if (Array.isArray(data.tasks)) window.InnoState.tasks = data.tasks;
  if (Array.isArray(data.types)) window.InnoState.types = data.types;
  if (Array.isArray(data.components)) window.InnoState.components = data.components;
  if (Array.isArray(data.registry)) window.InnoState.registry = data.registry;
  if (Array.isArray(data.ini)) window.InnoState.ini = data.ini;
  if (Array.isArray(data.run)) window.InnoState.run = data.run;
  if (Array.isArray(data.languages)) window.InnoState.languages = data.languages;
  if (Array.isArray(data.customMessages)) window.InnoState.customMessages = data.customMessages;
  if (typeof data.pascalCode === "string") window.InnoState.pascalCode = data.pascalCode;
};
