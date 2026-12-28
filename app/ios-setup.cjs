/* אחרי cap add ios / cap sync ios: מה שהתבנית של Capacitor לא יודעת על האתר. אפשר להריץ שוב ושוב.
   ניתוב לתיקיות, אייקון, מסך פתיחה, עברית, והצהרת ההצפנה שאפל שואלת עליה בכל העלאה. */
'use strict';
const fs = require('fs'), path = require('path'), A = path.join(__dirname, 'ios/App/App'), copy = (a, b) => fs.copyFileSync(path.join(__dirname, a), path.join(A, b));
if (!/CAPBridgeViewController\(\)|SiteViewController/.test(fs.readFileSync(path.join(A, 'CapacitorView.swift'), 'utf8'))) throw new Error('התבנית של Capacitor השתנתה: לבדוק את ios-files/CapacitorView.swift');
copy('ios-files/CapacitorView.swift', 'CapacitorView.swift');
copy('assets/icon.png', 'Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');
['', '-1', '-2'].forEach(x => copy('assets/splash.png', `Assets.xcassets/Splash.imageset/splash-2732x2732${x}.png`));
const P = path.join(A, 'Info.plist'); let s = fs.readFileSync(P, 'utf8');
s = s.replace(/(<key>CFBundleDevelopmentRegion<\/key>\s*<string>)[^<]*/, '$1he');
if (!s.includes('ITSAppUsesNonExemptEncryption')) s = s.replace(/<\/dict>\s*<\/plist>/, '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n</dict>\n</plist>');
fs.writeFileSync(P, s); console.log('הפרויקט ב-ios/ מוכן. ממשיכים ב-Xcode: npm run open');
