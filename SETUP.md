# রাজমিস্ত্রি ক্যালকুলেটর — PWA প্রজেক্ট

## এই প্যাকেজে
- বাংলা মোবাইল-ফ্রেন্ডলি PWA
- Manifest, icon ও Service Worker
- আলাদা ফুটিং, পিলার, গ্রেড বিম, ছাদ বিম, ছাদ ঢালাই, গাঁথুনি, প্লাস্টার, সিঁড়ি ও লিন্টার পেজ
- প্রাথমিক কংক্রিট/সামগ্রী ও রডের ওজন ক্যালকুলেশন
- LocalStorage-এ ডিভাইস-ভিত্তিক প্রজেক্ট সংরক্ষণ
- Firebase Google Sign-In-এর কোড কাঠামো

## Google Login চালু করতে হবে
1. https://console.firebase.google.com/ এ একটি Firebase project তৈরি করুন।
2. Authentication > Sign-in method থেকে Google provider Enable করুন।
3. Project settings > General > Your apps > Web app তৈরি করে Firebase config কপি করুন।
4. `app.js`-এর `firebaseConfig`-এ apiKey, authDomain, projectId ও appId বসান।
5. Authentication > Settings > Authorized domains-এ আপনার হোস্টিং ডোমেইন যোগ করুন।
6. HTTPS-এ হোস্ট করুন।

Firebase-এর ফ্রি Spark প্ল্যান ব্যবহার করা যেতে পারে; Google login-এর জন্য Firebase project/config প্রয়োজন। Firebase-এর বর্তমান শর্ত/কোটা Console-এ যাচাই করুন।

## বিনামূল্যে হোস্টিং ও ইনস্টল
- GitHub-এ একটি public repository তৈরি করে এই ফোল্ডারের ফাইলগুলো আপলোড করুন।
- Repository Settings > Pages থেকে Deploy from branch নির্বাচন করে main / root প্রকাশ করুন।
- প্রকাশিত HTTPS URL Android Chrome-এ খুলুন; মেনু থেকে “Install app” বা “Add to Home screen” চাপুন।
- প্রথমবার অনলাইনে পেজ খুলে ক্যাশ সম্পূর্ণ হতে দিন। পরে মূল অ্যাপ UI অফলাইনে খোলা যাবে।

## সীমাবদ্ধতা / সতর্কতা
- এই সোর্স ZIP নিজে কোনো প্রকাশিত ওয়েবসাইট বা ইনস্টল করা APK নয়।
- Google OAuth config না বসানো পর্যন্ত লগইন কার্যকর হবে না।
- Firebase Google login ও offline calculator আলাদা বিষয়: প্রথম লগইন/টোকেন নবায়ন/অ্যাকাউন্ট যাচাইয়ের জন্য ইন্টারনেট দরকার হতে পারে।
- প্রজেক্টগুলো এখন শুধু সেই ডিভাইসের browser storage-এ থাকে; একাধিক ফোনে sync হয় না।
- হিসাবগুলো প্রাথমিক অনুমান; পূর্ণাঙ্গ structural design নয়। রডের bar bending schedule, stirrup, lap, anchorage, openings, wall/plaster thickness, stair geometry ইত্যাদি সম্পূর্ণ নয়। প্রকৌশলীর অনুমোদিত ড্রয়িং ছাড়া নির্মাণের সিদ্ধান্ত নেবেন না।
