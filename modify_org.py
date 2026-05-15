#!/usr/bin/env python3
import re

file_path = '/Users/panjunjun/Desktop/yigongbao/med-tech/src/views/module/org.vue'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = []
i = 0
while i < len(lines):
    line = lines[i]

    # 1. Change header-cell-style background
    if ":header-cell-style=\"{ background: '#f9fafb' }\"" in line:
        line = line.replace(
            ":header-cell-style=\"{ background: '#f9fafb' }\"",
            ":header-cell-style=\"{ background: '#f5f7fa', color: '#606266', fontWeight: 600 }\""
        )
        new_lines.append(line)
        i += 1
        continue

    # 2. After height="100%", add stripe on a new line with 12 spaces indentation
    if 'height="100%"' in line and i + 1 < len(lines) and 'stripe' not in lines[i + 1]:
        new_lines.append(line)
        # Add stripe line with 12 spaces indentation
        new_lines.append('            stripe\n')
        i += 1
        continue

    # 3. Change type="info" for row.orgCode in table (line 60 area)
    if 'type="info"' in line and 'row.orgCode' in line and 'selectedOrg' not in line:
        line = line.replace('type="info"', 'type="primary"')
        new_lines.append(line)
        i += 1
        continue

    # 4. Change type="info" for row.orgTypeName to dynamic type
    if 'type="info"' in line and 'row.orgTypeName' in line and 'selectedOrg' not in line and '||' in line:
        line = line.replace(
            'type="info"',
            ':type="row.orgType === \'1.1\' ? \'primary\' : \'warning\'"'
        )
        new_lines.append(line)
        i += 1
        continue

    # 5. Change type="info" for selectedOrg.orgCode in detail panel (line 140)
    if 'type="info"' in line and 'selectedOrg.orgCode' in line:
        line = line.replace('type="info"', 'type="primary"')
        new_lines.append(line)
        i += 1
        continue

    # 6. Keep selectedOrg.orgTypeName as type="info" - no change needed, skip explicitly
    # (already handled by the pattern above if needed)

    # 7. Add scrollbar styles before </style>
    if '</style>' in line:
        scrollbar_styles = '''// ── 表格容器滚动条 ──
.roles-list-wrap {
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: #d0d7de;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
}

'''
        new_lines.append(scrollbar_styles)
        new_lines.append(line)
        i += 1
        continue

    new_lines.append(line)
    i += 1

with open(file_path, 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("Changes applied successfully!")
