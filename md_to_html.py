import markdown
import argparse

def parse_args():
    parser = argparse.ArgumentParser(description='')
    parser.add_argument('-i', '--input', dest='input', type=str, required=True, help='Input MD file.')
    parser.add_argument('-o', '--output', dest='output', type=str, required=True, help='Output HTML file.')
    return parser.parse_args()

def convert(input_md, output_html):
    with open(f"{input_md}", "r", encoding="utf-8") as input_file:
        text = input_file.read()

    html = markdown.markdown(text)

    with open(f"{output_html}", "w", encoding="utf-8") as output_file:
        text = output_file.writelines(html)

if __name__ == "__main__":
    args = parse_args()
    convert(args.input, args.output)