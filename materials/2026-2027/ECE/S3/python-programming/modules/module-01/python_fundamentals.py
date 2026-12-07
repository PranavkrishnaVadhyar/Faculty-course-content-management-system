"""DEMONSTRATION MATERIAL: sample program created to show how the portal works."""

# Variables and types
name = "Student"
marks = [72, 85, 90]
average = sum(marks) / len(marks)

print(f"Hello, {name}!")
print("Average marks:", round(average, 2))

# Conditional
if average >= 80:
    print("Grade: A")
elif average >= 60:
    print("Grade: B")
else:
    print("Grade: C")

# Loop
for i, m in enumerate(marks, start=1):
    print(f"Test {i}: {m}")
