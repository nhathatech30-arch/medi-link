"""Đọc file Excel quy định nội dung và ghi ra JSON cho trang quản trị "Quy định nội dung".

    npm run export-rules                       (file mặc định nằm cạnh thư mục dự án)
    npm run export-rules -- "đường/dẫn.xlsx"

Cần Python và openpyxl (pip install openpyxl). Đóng hoặc lưu file Excel trước khi chạy.
Bố cục mỗi trang tính: A1 là tiêu đề; dòng in đậm toàn bộ là dòng tên cột; dòng chỉ có một ô,
đứng ngoài bảng, là ghi chú.
"""
import ast
import datetime
import io
import json
import operator
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT.parent / 'Quy-dinh-noi-dung-website-MEDILINK.xlsx'
TARGET = ROOT / 'frontend' / 'src' / 'admin' / 'guide' / 'contentRules.json'

CELL = re.compile(r'\$?\b([A-Z]{1,2})\$?(\d+)\b')
OPERATORS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}


def excel_round(value, digits=0):
    factor = 10 ** int(digits)
    result = int(abs(value) * factor + 0.5) / factor
    return result if value >= 0 else -result


FUNCTIONS = {'MIN': min, 'MAX': max, 'ROUND': excel_round}


def calculate(sheet, cell, seen=()):
    """Tính các công thức đơn giản khi file chưa lưu sẵn kết quả (file chưa mở và lưu bằng Excel)."""
    formula = cell.value[1:]
    length = re.fullmatch(r'IF\(([A-Z]+\d+)="","",LEN\(\1\)\)', formula)
    if length:
        other = sheet[length.group(1)].value
        return None if other is None else len(str(other))

    def reference(match):
        name = match.group(1) + match.group(2)
        if name in seen:
            raise ValueError(f'Công thức vòng tại ô {name}')
        other = sheet[name]
        value = other.value
        if isinstance(value, str) and value.startswith('='):
            value = calculate(sheet, other, (*seen, name))
        if not isinstance(value, (int, float)):
            raise ValueError(f'Ô {name} không phải số')
        return repr(value)

    def walk(node):
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.BinOp) and type(node.op) in OPERATORS:
            return OPERATORS[type(node.op)](walk(node.left), walk(node.right))
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in FUNCTIONS:
            return FUNCTIONS[node.func.id](*[walk(a) for a in node.args])
        raise ValueError('Công thức chưa hỗ trợ')

    expression = CELL.sub(reference, formula.replace('ROW()', str(cell.row)))
    return walk(ast.parse(expression, mode='eval').body)


def text(value):
    if value is None:
        return ''
    if isinstance(value, bool):
        return 'Có' if value else 'Không'
    if isinstance(value, (datetime.date, datetime.datetime)):
        return value.strftime('%d/%m/%Y')
    if isinstance(value, float):
        return str(int(value)) if value.is_integer() else f'{value:.2f}'.replace('.', ',')
    return str(value).strip()


def read_sheet(sheet, cached):
    def value_of(cell):
        value = cell.value
        if isinstance(value, str) and value.startswith('='):
            saved = cached[cell.coordinate].value
            if saved is None:
                try:
                    saved = calculate(sheet, cell)
                except (ValueError, SyntaxError, ZeroDivisionError) as error:
                    sys.exit(f'{sheet.title}!{cell.coordinate} ({value}): {error}. Mở file bằng Excel, lưu rồi chạy lại.')
            value = saved
        return text(value)

    title, blocks, table = '', [], None
    for row in sheet.iter_rows():
        values = [value_of(c) for c in row]
        filled = [i for i, v in enumerate(values) if v]
        if not filled:
            # Dòng trống kết thúc bảng chỉ khi sau đó là bảng mới hoặc ghi chú.
            if table:
                table['closed'] = True
            continue
        if row[0].row == 1:
            title = values[0]
            continue
        header = len(filled) > 1 and all(row[i].font.bold for i in filled)
        if header:
            table = {'type': 'table', 'headers': values, 'rows': [], 'closed': False}
            table['widths'] = [
                round(sheet.column_dimensions[openpyxl.utils.get_column_letter(i + 1)].width or 12)
                for i in range(len(values))
            ]
            blocks.append(table)
        elif table and (len(filled) > 1 or not table['closed']):
            table['rows'].append(values)
        else:
            table = None
            blocks.append({'type': 'text', 'text': ' '.join(values[i] for i in filled)})

    for block in blocks:
        block.pop('closed', None)

    return {'name': sheet.title, 'title': title, 'blocks': blocks}


def main():
    source = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else SOURCE
    if source.name.startswith('~$'):
        sys.exit('File "~$…" là file khoá tạm của Excel. Hãy chọn file gốc cùng tên.')
    if not source.is_file():
        sys.exit(f'Không thấy file: {source}')
    data = source.read_bytes()
    formulas = openpyxl.load_workbook(io.BytesIO(data))
    cached = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    sheets = [read_sheet(ws, cached[ws.title]) for ws in formulas.worksheets if ws.sheet_state == 'visible']

    TARGET.parent.mkdir(parents=True, exist_ok=True)
    result = {'source': source.name, 'sheets': sheets}
    TARGET.write_text(json.dumps(result, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    rows = sum(len(b.get('rows', [])) for s in sheets for b in s['blocks'])
    sys.stdout.reconfigure(encoding='utf-8')
    print(f'Đã ghi {len(sheets)} trang tính, {rows} dòng vào {TARGET.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
