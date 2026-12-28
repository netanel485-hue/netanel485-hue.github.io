"""מדעים לכיתה ה׳, בלי ניקוד. python3 tools/content/g5_science.py ואז python3 tools/split_data.py
הנושאים לפי תוכנית הלימודים של משרד החינוך לכיתה ה׳: מתכות, מלחים, הזנה, נשימה, מערכת השמש ותיכון של מוצר.
מבנה השורות מוסבר ב-g3_science.py."""
from g3_science import build

if __name__ == '__main__':
    build(['g5_science_a.py', 'g5_science_b.py', 'g5_science_c.py'], 5)
