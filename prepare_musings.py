import os
import datetime
import md_to_html

def add_ordinal_suffix(day):
    if 11 <= day <= 13:
        return f"{day}th"
    else:
        suffix = {1: "st", 2: "nd", 3: "rd"}.get(day % 10, "th")
        return f"{day}{suffix}"

os.makedirs("writings", exist_ok=True)
os.makedirs("musings", exist_ok=True)

ready_musings = os.listdir("writings")

with open(f"templates/writing.txt", "r", encoding="utf-8") as input_file:
    writing_template = input_file.read()

with open(f"templates/musings.txt", "r", encoding="utf-8") as input_file:
    musings_list_page_template = input_file.read()

musings_list_item_template = """
<div class="writing-list-item">
    <h5 class="writing-title">
        <a href="/musings/FILENAME_HERE" class="text-decoration-none">
            TITLE_HERE
        </a>
    </h5>
    <p class="writing-date">DATE_HERE</p>
</div>
"""

musing_list_items = ""

ready_musings_date_pairs = []
for m in ready_musings:
    with open(f"writings/{m}", "r", encoding="utf-8") as input_file:
        m_markdown = input_file.read()
    input_file.close()
    title = ""
    date_line = ""
    for i, line in enumerate(m_markdown.split('\n')):
        if i == 0:
            title = line.replace("#", "").strip()
        if "### Date:" in line:
            date_line = line
            break
    date = date_line.replace("### Date:", "").strip()
    ready_musings_date_pairs.append((datetime.datetime.strptime(date, '%d/%m/%Y'), title, m))

ready_musings = sorted(ready_musings_date_pairs, key=lambda x: x[0])

for date, title, m in ready_musings:
    m_html_file_name = m.replace(".md", ".html")
    md_to_html.convert(f"writings/{m}", f"musings/{m_html_file_name}")

    with open(f"musings/{m_html_file_name}", "r", encoding="utf-8") as input_file:
        m_markdown = input_file.read()
    input_file.close()

    with open(f"musings/{m_html_file_name}", "w", encoding="utf-8") as output_file:
        output_file.writelines(writing_template.replace("""<p class="text-center text-muted">Loading...</p>""", m_markdown))
    output_file.close()

    day_with_suffix = add_ordinal_suffix(date.day)
    musing_list_items += musings_list_item_template.replace("FILENAME_HERE", m_html_file_name).replace("TITLE_HERE", title).replace("DATE_HERE", date.strftime(f"%A, {day_with_suffix} of %B %Y"))

with open("musings.html", "w", encoding="utf-8") as output_musings_file:
    output_musings_file.writelines(musings_list_page_template.replace("""<!-- Posts will be loaded here by Python -->""", musing_list_items))
output_musings_file.close()

