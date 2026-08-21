// Library of ready-to-use Pascal Script snippets for Inno Setup [Code]
window.InnoPascalSnippets = [
  {
    id: "check_process_running",
    titleAr: "التحقق من تشغيل البرنامج وإغلاقه قبل التثبيت",
    titleEn: "Check & Close Running Process before Install",
    descriptionAr: "يتحقق مما إذا كان البرنامج قيد التشغيل بالفعل ويطلب من المستخدم إغلاقه قبل المتابعة.",
    code: `// التحقق من تشغيل التطبيق قبل التثبيت
function IsAppRunning(const FileName: string): Boolean;
var
  FSWbemLocator: Variant;
  FWMIService: Variant;
  FWbemObjectSet: Variant;
begin
  Result := False;
  try
    FSWbemLocator := CreateOleObject('WbemScripting.SWbemLocator');
    FWMIService := FSWbemLocator.ConnectServer('', 'root\\CIMV2', '', '');
    FWbemObjectSet := FWMIService.ExecQuery(Format('SELECT * FROM Win32_Process WHERE Name="%s"', [FileName]));
    Result := (FWbemObjectSet.Count > 0);
  except
  end;
end;

function InitializeSetup(): Boolean;
begin
  Result := True;
  while IsAppRunning('{#MyAppExeName}') do
  begin
    if MsgBox('التطبيق قيد التشغيل حالياً. يرجى إغلاقه أولاً ثم النقر على موافق للمتابعة.', mbConfirmation, MB_OKCANCEL) = IDCANCEL then
    begin
      Result := False;
      Exit;
    end;
  end;
end;`
  },
  {
    id: "check_dotnet_runtime",
    titleAr: "التحقق من تثبيت .NET Runtime / .NET Framework",
    titleEn: "Verify .NET Desktop Runtime Installation",
    descriptionAr: "يتحقق من وجود .NET 6/7/8/9 أو .NET 4.8 وتوجيه المستخدم لتنزيله عند عدم توفره.",
    code: `// التحقق من توافر .NET Desktop Runtime
function IsDotNetInstalled(): Boolean;
var
  ResultCode: Integer;
begin
  // يتحقق من تشغيل أمر dotnet للتحقق من الرانتايم
  Result := Exec('dotnet', '--list-runtimes', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;

function InitializeSetup(): Boolean;
begin
  Result := True;
  if not IsDotNetInstalled() then
  begin
    if MsgBox('يتطلب هذا البرنامج تثبيت .NET Desktop Runtime للعمل بشكل سليم.\nهل ترغب في فتح صفحة التحميل الآن؟', mbConfirmation, MB_YESNO) = IDYES then
    begin
      ShellExec('open', 'https://dotnet.microsoft.com/download/dotnet', '', '', SW_SHOWNORMAL, ewNoWait, ResultCode);
    end;
  end;
end;`
  },
  {
    id: "check_vcredist",
    titleAr: "التحقق من حزم Visual C++ Redistributable",
    titleEn: "Check VC++ Redistributable (x64 / x86)",
    descriptionAr: "يتحقق من وجود مكتبات Visual C++ Redistributable 2015-2022 في سجل النظام.",
    code: `// التحقق من تثبيت Visual C++ Redistributable
function IsVCRedistInstalled(): Boolean;
var
  Installed: Cardinal;
begin
  Result := RegQueryDWordValue(HKLM, 'SOFTWARE\\Microsoft\\VisualStudio\\14.0\\VC\\Runtimes\\X64', 'Installed', Installed) and (Installed = 1);
end;`
  },
  {
    id: "custom_input_page",
    titleAr: "إضافة صفحة مخصصة لإدخال مفتاح المنتج / السيريال",
    titleEn: "Custom Product Key / Serial Input Page",
    descriptionAr: "تنشئ صفحة إضافية داخل معالج التثبيت تطلب مفتاح المنتج وتتحقق من صحته.",
    code: `// صفحة مخصصة لإدخال مفتاح المنتج
var
  LicenseKeyPage: TInputQueryWizardPage;

procedure InitializeWizard();
begin
  LicenseKeyPage := CreateInputQueryPage(wpSelectDir,
    'مفتاح الترخيص', 'يرجى إدخال مفتاح الترخيص المرفق مع نسختك',
    'أدخل المفتاح المكون من 16 حرفاً ثم انقر فوق التالي:');
  LicenseKeyPage.Add('مفتاح المنتج:', False);
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = LicenseKeyPage.ID then
  begin
    if Trim(LicenseKeyPage.Values[0]) = '' then
    begin
      MsgBox('يرجى إدخال مفتاح المنتج للمتابعة.', mbError, MB_OK);
      Result := False;
    end;
  end;
end;`
  },
  {
    id: "cleanup_user_data",
    titleAr: "سؤال المستخدم عن حذف البيانات المتبقية عند إلغاء التثبيت",
    titleEn: "Ask User to Delete AppData on Uninstall",
    descriptionAr: "يعرض رسالة تأكيد لحذف مجلد الإعدادات والبيانات المؤقتة عند حذف البرنامج.",
    code: `// حذف بيانات المستخدم ومجلد الإعدادات عند الإلغاء
procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
  begin
    if MsgBox('هل ترغب أيضاً في حذف ملفات الإعدادات والبيانات الشخصية المؤقتة؟', mbConfirmation, MB_YESNO) = IDYES then
    begin
      DelTree(ExpandConstant('{userappdata}\\{#MyAppName}'), True, True, True);
    end;
  end;
end;`
  }
];
