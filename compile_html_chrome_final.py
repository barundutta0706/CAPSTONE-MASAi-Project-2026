import re
import os
import shutil
import subprocess
from pathlib import Path

def format_text(text):
    # Format inline code first to avoid breaking other replacements
    text = re.sub(r'`(.*?)`', r'<code>\1</code>', text)

    # Format bold text: **text** -> <b>text</b>
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)

    # Format italic text: *text* -> <i>text</i>
    text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)

    # Format markdown links: [label](url) -> <a href="\2">\1</a>
    text = re.sub(r'\[(.*?)\]\((.*?)\)', r'<a href="\2">\1</a>', text)

    # Format footnote markers: [^1] -> <sup>[1]</sup>
    text = re.sub(r'\[\^(\d+)\]', r'<sup>[\1]</sup>', text)

    # Replace characters
    text = text.replace('•', '&bull;')
    text = text.replace('\u2014', '&mdash;')
    text = text.replace('\u2013', '&ndash;')
    text = text.replace('\u201c', '&ldquo;')
    text = text.replace('\u201d', '&rdquo;')
    text = text.replace('\u2018', '&lsquo;')
    text = text.replace('\u2019', '&rsquo;')
    text = text.replace('\u2192', '&rarr;')
    text = text.replace('$\\rightarrow$', '&rarr;')

    return text

def convert_md_to_html(md_text):
    lines = md_text.split('\n')
    html_lines = []

    in_list = False
    in_table = False
    in_code = False
    code_lines = []

    for line in lines:
        stripped = line.strip()

        # 1. Skip carousel block delimiters and slide comments
        if stripped.startswith('````carousel') or stripped.startswith('````') or stripped.startswith('<!-- slide -->'):
            continue

        # 2. Code blocks
        if stripped.startswith('```'):
            if in_code:
                in_code = False
                code_text = '\n'.join(code_lines)
                code_text = code_text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
                html_lines.append(f'<pre><code>{code_text}</code></pre>')
                code_lines = []
            else:
                if in_list:
                    html_lines.append('</ul>')
                    in_list = False
                if in_table:
                    html_lines.append('</tbody></table>')
                    in_table = False
                in_code = True
            continue

        if in_code:
            code_lines.append(line)
            continue

        # 3. Tables
        if stripped.startswith('|'):
            if not in_table:
                if in_list:
                    html_lines.append('</ul>')
                    in_list = False
                html_lines.append('<table class="data-table">')
                in_table = True
                cols = [c.strip() for c in stripped.split('|')[1:-1]]
                html_lines.append('<thead><tr>')
                for col in cols:
                    html_lines.append(f'<th>{format_text(col)}</th>')
                html_lines.append('</tr></thead><tbody>')
                continue
            else:
                if re.match(r'^\|[\s\-\:|]*\|$', stripped):
                    continue
                cols = [c.strip() for c in stripped.split('|')[1:-1]]
                html_lines.append('<tr>')
                for col in cols:
                    formatted_col = format_text(col)
                    formatted_col = formatted_col.replace('&lt;br&gt;', '<br>').replace('<br>', '<br>')
                    html_lines.append(f'<td>{formatted_col}</td>')
                html_lines.append('</tr>')
                continue
        elif in_table:
            html_lines.append('</tbody></table>')
            in_table = False

        # 4. Headings
        heading_match = re.match(r'^(#{1,6})\s+(.*)', stripped)
        if heading_match:
            if in_list:
                html_lines.append('</ul>')
                in_list = False
            level = len(heading_match.group(1))
            title = heading_match.group(2).strip()
            html_lines.append(f'<h{level}>{format_text(title)}</h{level}>')
            continue

        # 5. Lists
        list_match = re.match(r'^[\-\*•]\s+(.*)', stripped)
        if list_match:
            if not in_list:
                html_lines.append('<ul>')
                in_list = True
            item_text = list_match.group(1).strip()
            item_formatted = format_text(item_text)
            html_lines.append(f'<li>{item_formatted}</li>')
            continue
        elif in_list and not stripped:
            # Keep list open on blank line, wait for next non-list line
            pass

        # 6. Paragraphs and images
        if stripped:
            if in_list:
                html_lines.append('</ul>')
                in_list = False

            # Check Image
            img_match = re.match(r'^!\[(.*?)\]\((.*?)\)', stripped)
            if img_match:
                alt = img_match.group(1)
                src = img_match.group(2)
                if src.startswith('file:///'):
                    src = src.replace('file:///', 'file://')
                html_lines.append(f'<div class="image-container"><img src="{src}" alt="{alt}"/><div class="image-caption">Fig: {alt}</div></div>')
                continue

            # Check footnote definition
            footnote_def_match = re.match(r'^\[\^(\d+)\]:\s+(.*)', stripped)
            if footnote_def_match:
                fn_num = footnote_def_match.group(1)
                fn_content = footnote_def_match.group(2).strip()
                if fn_content.startswith('http'):
                    fn_content = f'<a href="{fn_content}">{fn_content}</a>'
                html_lines.append(f'<p class="footnote-def"><sup>[{fn_num}]</sup> {fn_content}</p>')
                continue

            # Regular text paragraph
            # Skip metadata block at the top if it starts with >
            if line.startswith("> "):
                continue

            line_formatted = format_text(stripped)
            line_formatted = line_formatted.replace('&lt;br&gt;', '<br>').replace('<br>', '<br>')
            html_lines.append(f'<p>{line_formatted}</p>')
        else:
            if in_list:
                html_lines.append('</ul>')
                in_list = False

    if in_list:
        html_lines.append('</ul>')
    if in_table:
        html_lines.append('</tbody></table>')

    return '\n'.join(html_lines)

def run():
    workspace_dir = Path(r"c:\Users\dutta\OneDrive\Desktop\Capstone Project BITSoM")
    md_path = workspace_dir / "SwasthyaMitra_AI_Phase_2_5_Submission.md"
    html_output_path = workspace_dir / "submission_final.html"
    pdf_output_path = workspace_dir / "SwasthyaMitra_AI_Phase_2_5_Submission.pdf"
    secondary_pdf_path = Path(r"c:\Users\dutta\OneDrive\Desktop\BitSom Divya\SwasthyaMitra_AI_Phase_2_5_Submission.pdf")

    if not md_path.exists():
        print(f"Error: Markdown file not found at {md_path}")
        return

    print(f"Reading markdown content from: {md_path}")
    md_text = md_path.read_text(encoding="utf-8")

    # Process text (remove title since we'll build a custom cover page)
    md_text_clean = re.sub(r'^# SwasthyaMitra AI — Capstone Project Submission \(Phases 2-5\)', '', md_text)

    print("Converting Markdown to HTML...")
    html_body = convert_md_to_html(md_text_clean)

    # CSS Stylesheet matching SwasthyaMitra_AI_version1.pdf
    full_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>SwasthyaMitra AI — Capstone Project Submission</title>
    <!-- Load Google Fonts for perfect typography across English, Hindi, Tamil, and Bengali -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Noto+Sans+Bengali:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&family=Noto+Sans+Tamil:wght@400;700&family=Noto+Sans:wght@400;700&display=swap" rel="stylesheet">
    <style>
        @page {{
            size: A4;
            margin: 20mm 15mm 20mm 15mm;
        }}

        body {{
            font-family: 'Inter', 'Noto Sans', 'Noto Sans Devanagari', 'Noto Sans Tamil', 'Noto Sans Bengali', sans-serif;
            color: #2D3748;
            line-height: 1.6;
            font-size: 10.5pt;
            margin: 0;
            padding: 0;
        }}

        /* Cover Page Styling */
        .cover-page {{
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            page-break-after: always;
            padding-top: 40mm;
            box-sizing: border-box;
        }}

        .cover-logo {{
            font-size: 48pt;
            color: #005B5C;
            margin-bottom: 20px;
            font-weight: 700;
        }}

        .cover-title {{
            font-size: 26pt;
            color: #2D3748;
            font-weight: 700;
            margin: 10px 0;
            line-height: 1.2;
        }}

        .cover-subtitle {{
            font-size: 16pt;
            color: #005B5C;
            font-weight: 600;
            margin-bottom: 50px;
        }}

        .cover-meta {{
            margin-top: auto;
            border-top: 2px solid #005B5C;
            padding-top: 20px;
            width: 80%;
            font-size: 11pt;
            color: #4A5568;
            text-align: left;
        }}

        .cover-meta table {{
            width: 100%;
            border: none;
        }}

        .cover-meta td {{
            border: none;
            padding: 5px;
        }}

        /* Headings */
        h1 {{
            color: #005B5C;
            font-size: 20pt;
            font-weight: 700;
            margin-top: 30px;
            margin-bottom: 15px;
            page-break-before: always;
            border-bottom: 2px solid #005B5C;
            padding-bottom: 5px;
        }}

        /* Disable page break before first heading */
        .content-start h1:first-of-type {{
            page-break-before: avoid;
        }}

        h2 {{
            color: #005B5C;
            font-size: 14pt;
            font-weight: 600;
            margin-top: 25px;
            margin-bottom: 10px;
            border-bottom: 1px solid #E2E8F0;
            padding-bottom: 3px;
        }}

        h3 {{
            color: #2D3748;
            font-size: 11.5pt;
            font-weight: 600;
            margin-top: 18px;
            margin-bottom: 5px;
        }}

        h4 {{
            color: #4A5568;
            font-size: 10.5pt;
            font-weight: 600;
            margin-top: 12px;
            margin-bottom: 5px;
        }}

        p {{
            margin: 0 0 10px 0;
            text-align: justify;
        }}

        /* Lists */
        ul {{
            margin: 0 0 15px 0;
            padding-left: 20px;
        }}

        li {{
            margin-bottom: 5px;
            text-align: justify;
        }}

        /* Tables */
        .data-table {{
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            font-size: 9.5pt;
            page-break-inside: avoid;
        }}

        .data-table th {{
            background-color: #005B5C;
            color: white;
            font-weight: 600;
            text-align: left;
            padding: 8px 10px;
            border: 1px solid #004D4E;
        }}

        .data-table td {{
            padding: 8px 10px;
            border: 1px solid #E2E8F0;
        }}

        .data-table tr:nth-child(even) {{
            background-color: #F7FAFC;
        }}

        /* Images */
        .image-container {{
            text-align: center;
            margin: 20px 0;
            page-break-inside: avoid;
        }}

        .image-container img {{
            max-width: 90%;
            max-height: 100mm;
            border: 1px solid #E2E8F0;
            border-radius: 4px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }}

        .image-caption {{
            font-size: 8.5pt;
            color: #718096;
            margin-top: 5px;
            font-style: italic;
        }}

        /* Code blocks */
        pre {{
            background-color: #F7FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 4px;
            padding: 10px;
            overflow-x: auto;
            margin: 15px 0;
            page-break-inside: avoid;
        }}

        code {{
            font-family: 'Courier New', Courier, monospace;
            font-size: 9pt;
            color: #2D3748;
        }}

        /* Typography details */
        b, strong {{
            font-weight: 600;
        }}

        a {{
            color: #1976D2;
            text-decoration: none;
        }}

        a:hover {{
            text-decoration: underline;
        }}

        blockquote {{
            margin: 15px 0;
            padding: 10px 15px;
            background-color: #F7FAFC;
            border-left: 4px solid #005B5C;
            font-style: italic;
            color: #4A5568;
        }}

        .footnote-def {{
            font-size: 8.5pt;
            color: #4A5568;
            margin: 3px 0;
            line-height: 1.4;
        }}
    </style>
</head>
<body>

    <!-- Cover Page -->
    <div class="cover-page">
        <div class="cover-logo">🏥</div>
        <div class="cover-title">SwasthyaMitra AI</div>
        <div class="cover-subtitle">Multilingual AI Voice & Chat Healthcare Assistant</div>
        <div style="font-size: 14pt; color: #4A5568; margin-bottom: 60px;">Capstone Project Case Study (Phases 2-5)</div>

        <div class="cover-meta">
            <table>
                <tr>
                    <td><strong>Course:</strong> Product Management with GenAI & Agentic AI</td>
                    <td><strong>Institution:</strong> BITS School of Management (BITSoM)</td>
                </tr>
                <tr>
                    <td><strong>Authors:</strong> Divya, Barun, Senthil, Shreyash</td>
                    <td><strong>Date:</strong> June 9, 2026</td>
                </tr>
            </table>
        </div>
    </div>

    <!-- Main Content -->
    <div class="content-start">
        {html_body}
    </div>

</body>
</html>
"""

    print(f"Writing parsed HTML to: {html_output_path}")
    html_output_path.write_text(full_html, encoding="utf-8")

    # Run Headless Chrome to print to PDF
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    print("Invoking Chrome headless print-to-pdf...")
    try:
        subprocess.run([
            chrome_path,
            "--headless",
            "--disable-gpu",
            "--no-sandbox",
            f"--print-to-pdf={pdf_output_path}",
            str(html_output_path)
        ], check=True)
        print(f"PDF successfully compiled and written to: {pdf_output_path}")
        print(f"File size: {pdf_output_path.stat().st_size} bytes")

        # Copy to secondary workspace folder on Desktop
        print(f"Copying PDF to secondary location: {secondary_pdf_path}")
        shutil.copy2(pdf_output_path, secondary_pdf_path)
        print("Copy completed successfully!")
    except Exception as e:
        print("Chrome print-to-pdf failed:", e)

if __name__ == "__main__":
    run()
