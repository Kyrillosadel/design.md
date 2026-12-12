"""Generate site/tokens.css from the YAML tokens in DESIGN.md.

Usage: python3 go-matrix/tokens_to_css.py
Every colour, radius, spacing, type and motion token becomes a CSS custom
property, so the site reads its values straight from DESIGN.md.
"""
import pathlib
import re
import yaml

HERE = pathlib.Path(__file__).parent
text = (HERE / "DESIGN.md").read_text(encoding="utf-8")
tokens = yaml.safe_load(re.match(r"^---\n(.*?)\n---\n", text, re.S).group(1))


def flat(d, prefix):
    for k, v in d.items():
        name = f"{prefix}-{k}"
        if isinstance(v, dict):
            yield from flat(v, name)
        else:
            yield name, v


lines = ["/* Generated from DESIGN.md by tokens_to_css.py. Do not edit by hand. */", ":root{"]
for group, prefix in [("colors", "--color"), ("rounded", "--radius"), ("spacing", "--space")]:
    for name, value in flat(tokens.get(group, {}), prefix):
        lines.append(f"  {name}:{value};")


def typo(d, prefix):
    for k, v in d.items():
        if "fontFamily" in v:
            p = f"{prefix}-{k}"
            lines.append(f"  {p}-family:{v['fontFamily']},system-ui,sans-serif;")
            lines.append(f"  {p}-size:{v['fontSize']};")
            lines.append(f"  {p}-weight:{v['fontWeight']};")
            lines.append(f"  {p}-leading:{v['lineHeight']};")
            if "letterSpacing" in v:
                lines.append(f"  {p}-tracking:{v['letterSpacing']};")
        else:
            typo(v, f"{prefix}-{k}")


typo(tokens.get("typography", {}), "--type")
for k, v in tokens.get("motion", {}).items():
    lines.append(f"  --motion-{k}:{v['duration']} {v['timingFunction']} {v.get('delay', '0ms')};")
    lines.append(f"  --ease-{k}:{v['timingFunction']};")
    lines.append(f"  --dur-{k}:{v['duration']};")
lines.append("}")
(HERE / "site" / "tokens.css").write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"wrote {len(lines) - 3} tokens to site/tokens.css")
