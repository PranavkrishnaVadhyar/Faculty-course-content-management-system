"""DEMONSTRATION MATERIAL: sample program created to show how the portal works."""

def to_fahrenheit(celsius):
    return celsius * 9 / 5 + 32

for c in (0, 25, 100):
    print(f"{c} C = {to_fahrenheit(c)} F")
