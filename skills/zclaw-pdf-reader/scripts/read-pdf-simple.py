#!/usr/bin/env python3
import sys
from pathlib import Path

# 添加脚本路径到 sys.path
script_dir = Path(__file__).parent
sys.path.insert(0, str(script_dir))

try:
    from PyPDF2 import PdfReader
except ImportError:
    print("PyPDF2 未安装，请先运行 pip install PyPDF2")
    sys.exit(1)

if len(sys.argv) < 4:
    print("用法：python read-pdf.py range <PDF 路径> 起始页 结束页")
    sys.exit(1)

pdf_path = sys.argv[2]
start_page = int(sys.argv[3])
end_page = int(sys.argv[4])

reader = PdfReader(pdf_path)
num_pages = len(reader.pages)

if start_page < 1 or end_page > num_pages or start_page > end_page:
    print(f"页码范围无效，有效范围为 1-{num_pages}")
    sys.exit(1)

# 提取文本
texts = []
for i in range(start_page - 1, end_page):
    text = reader.pages[i].extract_text() or ""
    texts.append(text)

full_text = '\n'.join(texts)

print(f"PDF 文件：{Path(pdf_path).name}")
print(f"PDF 标题：{reader.metadata.get('title', '未知')}")
print(f"页码范围：{start_page} - {end_page}")
print(f"\n文本内容:\n{full_text}\n{'-'*40}")
