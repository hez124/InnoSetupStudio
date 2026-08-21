# -*- coding: utf-8 -*-
import os
import sys
import json
import uuid
import shutil
import subprocess
import threading
import webbrowser
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

# Ensure UTF-8 console output on Windows
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
PROJECTS_DIR = BASE_DIR / "projects"
OUTPUT_DIR = BASE_DIR / "output"
CONFIG_FILE = BASE_DIR / "config.json"

PORT = 5678

def load_config():
    default_config = {
        "iscc_path": detect_iscc(),
        "last_projects": [],
        "language": "ar",
        "theme": "dark"
    }
    if CONFIG_FILE.exists():
        try:
            with open(CONFIG_FILE, "r", encoding="utf-8") as f:
                default_config.update(json.load(f))
        except Exception:
            pass
    return default_config

def save_config(cfg):
    try:
        with open(CONFIG_FILE, "w", encoding="utf-8") as f:
            json.dump(cfg, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error saving config: {e}")

def detect_iscc():
    search_paths = [
        r"C:\Program Files\Inno Setup 7\ISCC.exe",
        r"C:\Program Files (x86)\Inno Setup 7\ISCC.exe",
        r"C:\Program Files\Inno Setup 6\ISCC.exe",
        r"C:\Program Files (x86)\Inno Setup 6\ISCC.exe",
        r"C:\Program Files\Inno Setup 5\ISCC.exe",
        r"C:\Program Files (x86)\Inno Setup 5\ISCC.exe",
    ]
    for p in search_paths:
        if os.path.isfile(p):
            return p
    where_iscc = shutil.which("iscc") or shutil.which("ISCC.exe")
    if where_iscc:
        return where_iscc
    return ""

def open_native_file_dialog(title="اختر ملف", file_types="جميع الملفات (*.*)|*.*"):
    ps_script = f'''
    [System.Reflection.Assembly]::LoadWithPartialName("System.Windows.Forms") | Out-Null
    $dialog = New-Object System.Windows.Forms.OpenFileDialog
    $dialog.Title = "{title}"
    $dialog.Filter = "{file_types}"
    $dialog.RestoreDirectory = $true
    $form = New-Object System.Windows.Forms.Form
    $form.TopMost = $true
    if ($dialog.ShowDialog($form) -eq [System.Windows.Forms.DialogResult]::OK) {{
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        Write-Output $dialog.FileName
    }}
    $form.Dispose()
    '''
    try:
        result = subprocess.run(["powershell", "-Sta", "-NoProfile", "-Command", ps_script], capture_output=True, text=True, timeout=120)
        path = result.stdout.strip()
        return path if path and os.path.exists(path) else None
    except Exception as e:
        print(f"File dialog error: {e}")
        return None

def open_native_folder_dialog(title="اختر مجلد"):
    ps_script = f'''
    [System.Reflection.Assembly]::LoadWithPartialName("System.Windows.Forms") | Out-Null
    $dialog = New-Object System.Windows.Forms.FolderBrowserDialog
    $dialog.Description = "{title}"
    $dialog.ShowNewFolderButton = $true
    $form = New-Object System.Windows.Forms.Form
    $form.TopMost = $true
    if ($dialog.ShowDialog($form) -eq [System.Windows.Forms.DialogResult]::OK) {{
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        Write-Output $dialog.SelectedPath
    }}
    $form.Dispose()
    '''
    try:
        result = subprocess.run(["powershell", "-Sta", "-NoProfile", "-Command", ps_script], capture_output=True, text=True, timeout=120)
        path = result.stdout.strip()
        return path if path and os.path.exists(path) else None
    except Exception as e:
        print(f"Folder dialog error: {e}")
        return None

def format_size(bytes_sz):
    for unit in ['B', 'KB', 'MB', 'GB', 'TB']:
        if bytes_sz < 1024.0:
            return f"{bytes_sz:.2f} {unit}"
        bytes_sz /= 1024.0
    return f"{bytes_sz:.2f} PB"

def scan_directory_tree(folder_path):
    folder = Path(folder_path)
    if not folder.exists() or not folder.is_dir():
        return {"error": "المجلد غير موجود"}
    
    files_list = []
    total_size = 0
    file_count = 0
    dir_count = 0
    
    for root, dirs, files in os.walk(folder):
        dir_count += len(dirs)
        for file in files:
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, folder_path)
            try:
                sz = os.path.getsize(full_path)
                total_size += sz
            except Exception:
                sz = 0
            file_count += 1
            files_list.append({
                "source": full_path,
                "relative_path": rel_path.replace("\\", "/"),
                "dest_sub_dir": os.path.dirname(rel_path).replace("\\", "/"),
                "filename": file,
                "size_bytes": sz,
                "size_formatted": format_size(sz)
            })
            
    return {
        "folder_path": str(folder),
        "folder_name": folder.name,
        "files": files_list[:1000],
        "total_files": file_count,
        "total_dirs": dir_count,
        "total_size_bytes": total_size,
        "total_size_formatted": format_size(total_size)
    }

class InnoStudioRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def log_message(self, format, *args):
        # Clean logging
        sys.stdout.write(f"[{self.log_date_time_string()}] {format % args}\n")
        sys.stdout.flush()

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError):
            pass
        except Exception as e:
            sys.stderr.write(f"Request error: {e}\n")

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api_get(parsed)
            return

        if parsed.path == "/favicon.ico":
            icon_file = STATIC_DIR / "assets" / "favicon.ico"
            if not icon_file.exists():
                self.send_response(204)
                self.end_headers()
                return

        rel_path = parsed.path.lstrip("/")
        if not rel_path:
            self.path = "/index.html"
            super().do_GET()
            return

        file_to_check = (STATIC_DIR / rel_path).resolve()
        try:
            file_to_check.relative_to(STATIC_DIR.resolve())
        except ValueError:
            self.send_error(403, "Forbidden")
            return

        if file_to_check.exists() and file_to_check.is_file():
            super().do_GET()
        else:
            self.path = "/index.html"
            super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api_post(parsed)
        else:
            self.send_error(404, "Not Found")

    def handle_api_get(self, parsed):
        params = parse_qs(parsed.query)
        endpoint = parsed.path.replace("/api/", "")
        
        if endpoint == "status":
            cfg = load_config()
            iscc = cfg.get("iscc_path") or detect_iscc()
            iscc_exists = bool(iscc and os.path.isfile(iscc))
            iscc_ver = "Unknown"
            if iscc_exists:
                try:
                    res = subprocess.run([iscc, "/?"], capture_output=True, text=True, timeout=3)
                    lines = res.stdout.splitlines()
                    if lines:
                        iscc_ver = lines[0].strip()
                except Exception:
                    iscc_ver = "Inno Setup Compiler"
                    
            self.send_json({
                "status": "ok",
                "app": "Inno Setup Script Studio",
                "iscc_path": iscc,
                "iscc_found": iscc_exists,
                "iscc_version": iscc_ver,
                "projects_dir": str(PROJECTS_DIR),
                "output_dir": str(OUTPUT_DIR),
                "os": sys.platform
            })

        elif endpoint == "browse_file":
            title = params.get("title", ["اختر ملف"])[0]
            filter_str = params.get("filter", ["جميع الملفات (*.*)|*.*"])[0]
            selected = open_native_file_dialog(title, filter_str)
            self.send_json({"selected": selected})

        elif endpoint == "browse_folder":
            title = params.get("title", ["اختر مجلد"])[0]
            selected = open_native_folder_dialog(title)
            self.send_json({"selected": selected})

        elif endpoint == "scan_folder":
            folder = params.get("path", [""])[0]
            if folder:
                res = scan_directory_tree(folder)
                self.send_json(res)
            else:
                self.send_json({"error": "يرجى تحديد مسار المجلد"})

        elif endpoint == "generate_guid":
            new_guid = f"{{{{{str(uuid.uuid4()).upper()}}}}}"
            self.send_json({"guid": new_guid})

        elif endpoint == "list_projects":
            projects = []
            if PROJECTS_DIR.exists():
                for f in PROJECTS_DIR.glob("*.inno-proj"):
                    try:
                        with open(f, "r", encoding="utf-8") as fp:
                            data = json.load(fp)
                            projects.append({
                                "filename": f.name,
                                "name": data.get("appName", f.stem),
                                "version": data.get("appVersion", "1.0.0"),
                                "lastModified": os.path.getmtime(f)
                            })
                    except Exception:
                        pass
            projects.sort(key=lambda x: x["lastModified"], reverse=True)
            self.send_json({"projects": projects})

        elif endpoint == "open_explorer":
            target = params.get("path", [str(OUTPUT_DIR)])[0]
            if os.path.exists(target):
                if os.path.isfile(target):
                    subprocess.run(f'explorer /select,"{target}"', shell=True)
                else:
                    subprocess.run(f'explorer "{target}"', shell=True)
                self.send_json({"status": "opened", "path": target})
            else:
                self.send_json({"error": "المسار غير موجود"})

        elif endpoint == "run_exe":
            exe_path = params.get("path", [""])[0]
            if exe_path and os.path.isfile(exe_path):
                os.startfile(exe_path)
                self.send_json({"status": "launched", "path": exe_path})
            else:
                self.send_json({"error": "الملف التنفيذي غير موجود"})
        else:
            self.send_json({"error": "Unknown endpoint"}, status=404)

    def handle_api_post(self, parsed):
        endpoint = parsed.path.replace("/api/", "")
        length = int(self.headers.get("Content-Length", 0))
        post_data = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        try:
            body = json.loads(post_data)
        except Exception:
            body = {}

        if endpoint == "save_config":
            cfg = load_config()
            cfg.update(body)
            save_config(cfg)
            self.send_json({"status": "ok", "config": cfg})

        elif endpoint == "save_project":
            name = body.get("projectName") or body.get("appName") or "untitled"
            clean_name = "".join(c for c in name if c.isalnum() or c in (" ", "_", "-")).strip()
            if not clean_name:
                clean_name = "project"
            proj_file = PROJECTS_DIR / f"{clean_name}.inno-proj"
            
            with open(proj_file, "w", encoding="utf-8") as f:
                json.dump(body, f, indent=2, ensure_ascii=False)
            self.send_json({"status": "saved", "path": str(proj_file), "filename": proj_file.name})

        elif endpoint == "load_project":
            filename = body.get("filename")
            if filename:
                proj_file = PROJECTS_DIR / filename
                if proj_file.exists():
                    with open(proj_file, "r", encoding="utf-8") as f:
                        data = json.load(f)
                    self.send_json({"status": "loaded", "data": data})
                    return
            self.send_json({"error": "الملف غير موجود"}, status=404)

        elif endpoint == "export_iss":
            iss_code = body.get("iss_code", "")
            save_path = body.get("save_path")
            if not save_path:
                name = body.get("appName", "setup").replace(" ", "_")
                save_path = str(OUTPUT_DIR / f"{name}.iss")
            
            Path(save_path).parent.mkdir(parents=True, exist_ok=True)
            with open(save_path, "w", encoding="utf-8") as f:
                f.write(iss_code)
            self.send_json({"status": "exported", "path": save_path})

        elif endpoint == "compile":
            iss_code = body.get("iss_code", "")
            app_name = body.get("appName", "Setup").replace(" ", "_")
            out_dir = body.get("outputDir") or str(OUTPUT_DIR)
            out_base = body.get("outputBaseFilename") or f"{app_name}_Setup"
            
            cfg = load_config()
            iscc_bin = cfg.get("iscc_path") or detect_iscc()
            
            if not iscc_bin or not os.path.isfile(iscc_bin):
                self.send_json({
                    "success": False,
                    "error": "لم يتم العثور على مجمع Inno Setup (ISCC.exe). يرجى التأكد من تثبيت Inno Setup أو تحديد مسار المجمع في الإعدادات.",
                    "logs": "Compiler not found."
                })
                return
            
            temp_iss = OUTPUT_DIR / f"_temp_{app_name}.iss"
            Path(out_dir).mkdir(parents=True, exist_ok=True)
            
            with open(temp_iss, "w", encoding="utf-8") as f:
                f.write(iss_code)
                
            cmd = [iscc_bin, f"/O{out_dir}", f"/F{out_base}", str(temp_iss)]
            
            try:
                process = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
                stdout = process.stdout or ""
                stderr = process.stderr or ""
                combined_logs = stdout + ("\n" + stderr if stderr else "")
                
                expected_exe = os.path.join(out_dir, f"{out_base}.exe")
                exe_exists = os.path.isfile(expected_exe)
                
                self.send_json({
                    "success": process.returncode == 0,
                    "returncode": process.returncode,
                    "logs": combined_logs,
                    "output_dir": out_dir,
                    "output_exe": expected_exe if exe_exists else None,
                    "exe_exists": exe_exists
                })
            except subprocess.TimeoutExpired:
                self.send_json({
                    "success": False,
                    "error": "استغرقت عملية التجميع وقتاً أطول من المتوقع (انتهت المهلة 180 ثانية).",
                    "logs": "Timeout."
                })
            except Exception as e:
                self.send_json({
                    "success": False,
                    "error": f"حدث خطأ أثناء التجميع: {str(e)}",
                    "logs": str(e)
                })
        else:
            self.send_json({"error": "Unknown POST endpoint"}, status=404)

    def send_json(self, data, status=200):
        res_bytes = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(res_bytes)))
        self.end_headers()
        self.wfile.write(res_bytes)

def check_existing_instance(port):
    """Check if Inno Setup Studio is already responding on this port."""
    try:
        import urllib.request
        req = urllib.request.Request(f"http://127.0.0.1:{port}/api/status", headers={"User-Agent": "InnoStudioChecker"})
        with urllib.request.urlopen(req, timeout=1.5) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return data.get("app") == "Inno Setup Script Studio" or "iscc_found" in data
    except Exception:
        pass
    return False

def create_server(start_port=5678, max_attempts=20):
    """Finds an available port and creates ThreadingHTTPServer safely."""
    # Crucial on Windows: disable SO_REUSEADDR to avoid multiple processes binding to same port
    ThreadingHTTPServer.allow_reuse_address = False
    
    for offset in range(max_attempts):
        port = start_port + offset
        
        # If another active instance of our studio is already running on this port, open it
        if check_existing_instance(port):
            print(f"[*] Inno Setup Script Studio is already running on port {port}!")
            webbrowser.open(f"http://127.0.0.1:{port}")
            return None, port
            
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), InnoStudioRequestHandler)
            server.daemon_threads = True
            return server, port
        except OSError as e:
            # Port is busy by another app, try next
            continue
            
    # Fallback to OS assigned free port
    server = ThreadingHTTPServer(("127.0.0.1", 0), InnoStudioRequestHandler)
    server.daemon_threads = True
    actual_port = server.server_address[1]
    return server, actual_port

def start_server():
    PROJECTS_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    
    server, port = create_server(start_port=PORT)
    
    if server is None:
        # Instance already running and browser opened
        print(f"[*] Browser opened to existing session: http://127.0.0.1:{port}")
        return
        
    print("==================================================")
    print("  [+] Inno Setup Script Studio Server Started [+]")
    print(f"  URL: http://127.0.0.1:{port}")
    print(f"  Storage: {BASE_DIR}")
    print("==================================================")
    
    def open_browser():
        webbrowser.open(f"http://127.0.0.1:{port}")
        
    threading.Timer(0.8, open_browser).start()
    
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
    finally:
        server.server_close()

if __name__ == "__main__":
    start_server()
