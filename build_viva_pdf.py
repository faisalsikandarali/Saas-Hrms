import os
import subprocess
import markdown

def generate_pdf():
    md_path = r"d:\Hrms  Fyp 8th\Hrms  Fyp 8th\FYP_VIVA_PREPARATION_GUIDE_ROMAN_URDU.md"
    html_path = r"d:\Hrms  Fyp 8th\Hrms  Fyp 8th\viva_guide_print.html"
    pdf_path = r"d:\Hrms  Fyp 8th\Hrms  Fyp 8th\HREVIA_X_FYP_VIVA_DEFENSE_GUIDE.pdf"

    if not os.path.exists(md_path):
        print(f"Error: {md_path} not found")
        return False

    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()

    # Convert markdown to html with tables and fenced code
    raw_html = markdown.markdown(md_text, extensions=['tables', 'fenced_code', 'nl2br'])

    full_html = f"""<!DOCTYPE html>
<html lang="ur-PK">
<head>
    <meta charset="UTF-8">
    <title>HREVIA-X FYP Viva & Defense Master Guide</title>
    <style>
        @page {{
            size: A4;
            margin: 18mm 15mm 18mm 15mm;
            @top-right {{
                content: "HREVIA-X FYP Defense Guide";
                font-size: 9pt;
                color: #64748b;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }}
            @bottom-left {{
                content: "Final Year Project (8th Semester) • Commercial Multi-Tenant SaaS HRMS";
                font-size: 8.5pt;
                color: #94a3b8;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }}
            @bottom-right {{
                content: "Page " counter(page);
                font-size: 9pt;
                font-weight: bold;
                color: #4f46e5;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }}
        }}

        * {{
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }}

        body {{
            font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif;
            font-size: 10.5pt;
            line-height: 1.55;
            color: #1e293b;
            background: #ffffff;
            margin: 0;
            padding: 0;
        }}

        /* Header Hero Banner */
        .hero-banner {{
            background: linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%);
            color: #ffffff;
            padding: 24px 28px;
            border-radius: 12px;
            margin-bottom: 25px;
            box-shadow: 0 4px 15px rgba(49, 46, 129, 0.15);
            border-left: 6px solid #6366f1;
        }}

        .hero-banner h1 {{
            margin: 0 0 6px 0;
            font-size: 22pt;
            font-weight: 800;
            letter-spacing: -0.5px;
            color: #ffffff;
        }}

        .hero-banner h3 {{
            margin: 0 0 14px 0;
            font-size: 12pt;
            font-weight: 500;
            color: #c7d2fe;
        }}

        .badge-row {{
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }}

        .hero-pill {{
            display: inline-block;
            background: rgba(255, 255, 255, 0.15);
            border: 1px solid rgba(255, 255, 255, 0.25);
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 8.5pt;
            font-weight: 600;
            color: #ffffff;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }}

        /* Headings */
        h1, h2, h3, h4 {{
            color: #0f172a;
            font-weight: 700;
            page-break-after: avoid;
        }}

        h2 {{
            font-size: 14.5pt;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 6px;
            margin-top: 24px;
            margin-bottom: 14px;
            color: #312e81;
            display: flex;
            align-items: center;
        }}

        h3 {{
            font-size: 12pt;
            color: #1e293b;
            margin-top: 16px;
            margin-bottom: 8px;
        }}

        h4 {{
            font-size: 11pt;
            color: #4338ca;
            margin-top: 12px;
            margin-bottom: 6px;
        }}

        p {{
            margin: 0 0 10px 0;
        }}

        ul, ol {{
            margin: 0 0 12px 0;
            padding-left: 22px;
        }}

        li {{
            margin-bottom: 5px;
        }}

        strong {{
            color: #0f172a;
        }}

        /* Blockquotes / Examiner Q&A Callouts */
        blockquote {{
            margin: 10px 0 14px 0;
            padding: 12px 16px;
            background: #f8fafc;
            border-left: 4px solid #4f46e5;
            border-radius: 0 8px 8px 0;
            color: #1e293b;
            font-size: 10pt;
            page-break-inside: avoid;
        }}

        blockquote p {{
            margin: 0;
        }}

        blockquote strong {{
            color: #312e81;
        }}

        /* Code / Monospace */
        code {{
            font-family: 'Consolas', 'Courier New', monospace;
            background: #f1f5f9;
            color: #0f172a;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 9.5pt;
            border: 1px solid #e2e8f0;
        }}

        pre {{
            background: #0f172a;
            color: #f8fafc;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 9.5pt;
            overflow-x: auto;
            margin: 10px 0;
            page-break-inside: avoid;
        }}

        pre code {{
            background: transparent;
            color: inherit;
            padding: 0;
            border: none;
        }}

        /* Tables */
        table {{
            width: 100%;
            border-collapse: collapse;
            margin: 14px 0 18px 0;
            font-size: 9.5pt;
            page-break-inside: avoid;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            border-radius: 6px;
            overflow: hidden;
        }}

        th, td {{
            padding: 8px 12px;
            border: 1px solid #cbd5e1;
            text-align: left;
            vertical-align: middle;
        }}

        th {{
            background: #312e81;
            color: #ffffff;
            font-weight: 600;
            text-transform: uppercase;
            font-size: 8.5pt;
            letter-spacing: 0.5px;
        }}

        tr:nth-child(even) {{
            background: #f8fafc;
        }}

        tr:hover {{
            background: #f1f5f9;
        }}

        /* Horizontal rule */
        hr {{
            border: none;
            border-top: 1px dashed #cbd5e1;
            margin: 20px 0;
        }}

        /* Checklist / Icons */
        .check-pill {{
            background: #dcfce7;
            color: #15803d;
            padding: 2px 8px;
            border-radius: 999px;
            font-weight: 600;
            font-size: 8.5pt;
        }}

        .cross-pill {{
            background: #fee2e2;
            color: #b91c1c;
            padding: 2px 8px;
            border-radius: 999px;
            font-weight: 600;
            font-size: 8.5pt;
        }}
    </style>
</head>
<body>

    <div class="hero-banner">
        <h1>HREVIA-X — Viva & Defense Master Guide</h1>
        <h3>Enterprise Multi-Tenant SaaS HRMS with AI Face Biometrics & Sales CRM</h3>
        <div class="badge-row">
            <span class="hero-pill">Final Year Project (8th Semester)</span>
            <span class="hero-pill">Academic Defense Notes</span>
            <span class="hero-pill">Production SaaS 2.0</span>
            <span class="hero-pill">EVIA-X AI Assistant</span>
        </div>
    </div>

    {raw_html}

</body>
</html>"""

    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(full_html)

    print(f"Generated printable HTML: {html_path}")

    # Edge executable path
    edge_exe = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
    if not os.path.exists(edge_exe):
        edge_exe = r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"

    if not os.path.exists(edge_exe):
        print("Error: Microsoft Edge executable not found")
        return False

    cmd = [
        edge_exe,
        "--headless",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={pdf_path}",
        html_path
    ]

    print("Running headless Microsoft Edge to render PDF...")
    result = subprocess.run(cmd, capture_output=True, text=True)

    if os.path.exists(pdf_path) and os.path.getsize(pdf_path) > 1000:
        size_kb = os.path.getsize(pdf_path) / 1024
        print(f"SUCCESS: Professional PDF generated successfully at:\n{pdf_path} ({size_kb:.1f} KB)")
        return True
    else:
        print("Failed to generate PDF. Subprocess output:", result.stdout, result.stderr)
        return False

if __name__ == '__main__':
    generate_pdf()
