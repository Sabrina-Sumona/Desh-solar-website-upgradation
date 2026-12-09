"use client";

import { useEffect, type RefObject } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";

// Display-only localization: never translate state keys, submitted form values,
// file names, technical model identifiers, or API/WhatsApp payloads.
const messages: Record<string, string> = {
  "Desh Solar Customer Care": "দেশ সোলার গ্রাহকসেবা",
  "How can we": "আমরা কীভাবে",
  "help?": "সাহায্য করতে পারি?",
  "Start Support Request →": "সহায়তার অনুরোধ শুরু করুন →",
  "Call 0255-168220": "কল করুন ০২৫৫-১৬৮২২০",
  "Call 01754-477488": "কল করুন ০১৭৫৪-৪৭৭৪৮৮",
  "Service Hours": "সেবার সময়",
  "10:00 AM – 11:00 PM": "সকাল ১০:০০ – রাত ১১:০০",
  "Availability": "সেবার দিন",
  "7 days a week": "সপ্তাহের ৭ দিন",
  "Support Scope": "সহায়তার ক্ষেত্র",
  "Product • System • Warranty • Installation": "পণ্য • সিস্টেম • ওয়ারেন্টি • স্থাপন",
  "Issue": "সমস্যা",
  "What happened?": "কী ঘটেছে?",
  "Identify": "শনাক্ত করুন",
  "Product": "পণ্য",
  "Check": "যাচাই",
  "Safe basics": "নিরাপদ প্রাথমিক যাচাই",
  "Evidence": "প্রমাণ",
  "Photo/code": "ছবি/কোড",
  "Support": "সহায়তা",
  "Review path": "যাচাইয়ের ধাপ",
  "Guided support flow": "নির্দেশিত সহায়তার ধাপ",
  "Faster context • Better support": "দ্রুত তথ্য • উন্নত সহায়তা",
  "Choose Support Type": "সহায়তার ধরন বেছে নিন",
  "Start with what you actually need.": "আপনার প্রয়োজন অনুযায়ী শুরু করুন।",
  "Customer Care": "গ্রাহকসেবা",
  "Guided Support": "নির্দেশিত সহায়তা",
  "6-step support flow": "৬ ধাপে সহায়তা",
  "Details": "বিস্তারিত",
  "Quick Checks": "প্রাথমিক যাচাই",
  "Review": "পর্যালোচনা",
  "What is happening?": "কী সমস্যা হচ্ছে?",
  "Identify equipment": "সরঞ্জাম শনাক্ত করুন",
  "Error + urgency": "ত্রুটি ও জরুরি অবস্থা",
  "Safe observations": "নিরাপদ পর্যবেক্ষণ",
  "Photo / file context": "ছবি ও ফাইল",
  "Support summary": "সহায়তার সারসংক্ষেপ",
  "Step 01 • Issue": "ধাপ ০১ • সমস্যা",
  "Step 02 • Product / System": "ধাপ ০২ • পণ্য / সিস্টেম",
  "Step 03 • Details": "ধাপ ০৩ • বিস্তারিত",
  "Step 04 • Quick Checks": "ধাপ ০৪ • প্রাথমিক যাচাই",
  "Step 05 • Evidence": "ধাপ ০৫ • প্রমাণ",
  "Step 06 • Review & Contact": "ধাপ ০৬ • পর্যালোচনা ও যোগাযোগ",
  "Identify the equipment.": "সরঞ্জাম শনাক্ত করুন।",
  "Product Type": "পণ্যের ধরন",
  "Brand": "ব্র্যান্ড",
  "Model": "মডেল",
  "Serial Number": "সিরিয়াল নম্বর",
  "Purchase Date": "ক্রয়ের তারিখ",
  "Invoice / Order Number": "ইনভয়েস / অর্ডার নম্বর",
  "Installation Location": "স্থাপনার স্থান",
  "System Size": "সিস্টেমের ক্ষমতা",
  "Error / Status Code": "ত্রুটি / স্ট্যাটাস কোড",
  "When did it start?": "কখন থেকে শুরু?",
  "What exactly is happening?": "ঠিক কী সমস্যা হচ্ছে?",
  "Normal": "সাধারণ",
  "Important": "গুরুত্বপূর্ণ",
  "Critical": "জরুরি",
  "Electrical safety:": "বৈদ্যুতিক নিরাপত্তা:",
  "Prepare safe troubleshooting context.": "নিরাপদ পর্যবেক্ষণের তথ্য প্রস্তুত করুন।",
  "Observation-only checks. No opening equipment or working on energized wiring.": "শুধু নিরাপদে পর্যবেক্ষণ করুন। যন্ত্র খুলবেন না বা বিদ্যুৎ সংযুক্ত তারে কাজ করবেন না।",
  "Add useful visual context.": "প্রয়োজনীয় ছবি বা প্রমাণ যোগ করুন।",
  "Product Label": "পণ্যের লেবেল",
  "Model / serial photo": "মডেল / সিরিয়ালের ছবি",
  "Error / Display": "ত্রুটি / ডিসপ্লে",
  "Screen or status photo": "স্ক্রিন বা স্ট্যাটাসের ছবি",
  "Site / Installation": "স্থাপনা / অবস্থান",
  "Photo or short video": "ছবি বা ছোট ভিডিও",
  "No files selected yet.": "এখনও কোনো ফাইল নির্বাচন করা হয়নি।",
  "Review and submit the support case.": "সহায়তার অনুরোধ পর্যালোচনা করে পাঠান।",
  "Support Type": "সহায়তার ধরন",
  "Not selected": "নির্বাচন করা হয়নি",
  "Brand / Model": "ব্র্যান্ড / মডেল",
  "Error Code": "ত্রুটি কোড",
  "Urgency": "জরুরিতা",
  "Description": "বিবরণ",
  "Customer Details": "গ্রাহকের তথ্য",
  "How can Desh Solar contact you?": "দেশ সোলার কীভাবে আপনার সঙ্গে যোগাযোগ করবে?",
  "Full Name": "পূর্ণ নাম",
  "Phone": "ফোন",
  "Email": "ইমেইল",
  "District / City": "জেলা / শহর",
  "Preparing WhatsApp…": "WhatsApp প্রস্তুত হচ্ছে…",
  "Submit Support Request →": "সহায়তার অনুরোধ পাঠান →",
  "Support request prepared": "সহায়তার অনুরোধ প্রস্তুত",
  "Open WhatsApp →": "WhatsApp খুলুন →",
  "Share Selected Evidence →": "নির্বাচিত প্রমাণ শেয়ার করুন →",
  "Prepared": "প্রস্তুত",
  "WhatsApp Sent": "WhatsApp-এ পাঠানো",
  "Under Review": "পর্যালোচনাধীন",
  "Resolved": "সমাধান হয়েছে",
  "Support request not submitted": "সহায়তার অনুরোধ পাঠানো যায়নি",
  "Please check the form": "ফর্মের তথ্য যাচাই করুন",
  "← Back": "← পিছনে",
  "Continue →": "এগিয়ে যান →",
  "Live Support Summary": "সরাসরি সহায়তার সারসংক্ষেপ",
  "Current issue": "বর্তমান সমস্যা",
  "Choose an issue": "একটি সমস্যা বেছে নিন",
  "Error": "ত্রুটি",
  "Best next action": "পরবর্তী করণীয়",
  "Relevant Help": "প্রাসঙ্গিক সহায়তা",
  "Maybe we can answer part of this immediately.": "কিছু প্রশ্নের উত্তর এখানেই পেতে পারেন।",
  "The suggestions below change with the selected issue.": "নির্বাচিত সমস্যার ভিত্তিতে নিচের পরামর্শ বদলাবে।",
  "Desh Solar • Bangladesh": "দেশ সোলার • বাংলাদেশ",
  "POWERING BANGLADESH FORWARD.": "বাংলাদেশকে এগিয়ে নিচ্ছে সৌরবিদ্যুৎ।",
  "BD": "বিডি",
  "Solar System Support": "সোলার সিস্টেম সহায়তা",
  "Product Support": "পণ্য সহায়তা",
  "Warranty Assistance": "ওয়ারেন্টি সহায়তা",
  "Installation & Maintenance": "স্থাপন ও রক্ষণাবেক্ষণ",
  "Order & Delivery": "অর্ডার ও ডেলিভারি",
  "Product Selection": "পণ্য নির্বাচন",
  "System Support": "সিস্টেম সহায়তা",
  "Complete Solar System": "সম্পূর্ণ সোলার সিস্টেম",
  "Hybrid Inverter": "হাইব্রিড ইনভার্টার",
  "Lithium Battery": "লিথিয়াম ব্যাটারি",
  "Solar Panel": "সোলার প্যানেল",
  "Portable Power Station": "পোর্টেবল পাওয়ার স্টেশন",
  "IPS / UPS": "আইপিএস / ইউপিএস",
  "Charge Controller": "চার্জ কন্ট্রোলার",
  "Other": "অন্যান্য",
  "Not sure / Complete System": "নিশ্চিত নই / সম্পূর্ণ সিস্টেম",
  "System completely off": "পুরো সিস্টেম বন্ধ",
  "No AC output": "এসি আউটপুট নেই",
  "Battery not charging": "ব্যাটারি চার্জ হচ্ছে না",
  "Solar input not detected": "সোলার ইনপুট শনাক্ত হয়নি",
  "Low solar generation": "সোলার উৎপাদন কম",
  "Monitoring / app problem": "মনিটরিং / অ্যাপ সমস্যা",
  "Product will not power on": "পণ্য চালু হচ্ছে না",
  "Unexpected error / alarm": "অপ্রত্যাশিত ত্রুটি / সতর্কতা",
  "Charging problem": "চার্জিং সমস্যা",
  "Output problem": "আউটপুট সমস্যা",
  "Connectivity / monitoring": "সংযোগ / মনিটরিং",
  "Other product issue": "অন্যান্য পণ্যের সমস্যা",
  "Product stopped working": "পণ্য কাজ করা বন্ধ করেছে",
  "Performance concern": "কার্যক্ষমতা নিয়ে সমস্যা",
  "Physical / manufacturing concern": "পণ্যের বাহ্যিক / উৎপাদনগত সমস্যা",
  "Warranty document question": "ওয়ারেন্টির কাগজপত্র সম্পর্কে প্রশ্ন",
  "Other warranty review": "অন্যান্য ওয়ারেন্টি যাচাই",
  "Installation concern": "স্থাপনজনিত সমস্যা",
  "Maintenance request": "রক্ষণাবেক্ষণের অনুরোধ",
  "Cable / structure concern": "তার / কাঠামো সংক্রান্ত সমস্যা",
  "Performance after installation": "স্থাপনের পর কার্যক্ষমতার সমস্যা",
  "Site change / expansion": "স্থান পরিবর্তন / সম্প্রসারণ",
  "Order status": "অর্ডারের অবস্থা",
  "Delivery delay": "ডেলিভারিতে দেরি",
  "Received wrong / damaged item": "ভুল / ক্ষতিগ্রস্ত পণ্য পেয়েছি",
  "Return / refund guidance": "ফেরত / টাকা ফেরতের নির্দেশনা",
  "Invoice / order document": "ইনভয়েস / অর্ডারের কাগজপত্র",
  "Choose solar panel": "সোলার প্যানেল বেছে নিন",
  "Choose inverter": "ইনভার্টার বেছে নিন",
  "Choose battery": "ব্যাটারি বেছে নিন",
  "Choose complete system": "সম্পূর্ণ সিস্টেম বেছে নিন",
  "Check compatibility": "সামঞ্জস্য যাচাই করুন",
  "Battery Support": "ব্যাটারি সহায়তা",
  "Inverter Support": "ইনভার্টার সহায়তা",
  "Warranty": "ওয়ারেন্টি",
  "Safety": "নিরাপত্তা",
  "Generation": "বিদ্যুৎ উৎপাদন",
  "Monitoring": "মনিটরিং",
  "Site": "স্থাপনা",
  "Delivery": "ডেলিভারি",
  "Nationwide Delivery": "সারাদেশে ডেলিভারি",
  "Return": "পণ্য ফেরত",
  "Customer Service": "গ্রাহকসেবা",
  "Authenticity": "পণ্যের সত্যতা",
  "If available": "জানা থাকলে",
  "If shown": "দেখানো হলে",
  "Optional": "ঐচ্ছিক",
  "Your name": "আপনার নাম",
  "Dhaka, Chattogram, etc.": "ঢাকা, চট্টগ্রাম ইত্যাদি",
  "City / district / site": "শহর / জেলা / স্থাপনা",
  "Today / yesterday / date": "আজ / গতকাল / তারিখ",
  "Describe what you see, hear, or cannot do.": "কী দেখছেন, শুনছেন বা করতে পারছেন না তা লিখুন।",
  "System is usable but something is wrong.": "সিস্টেম চলছে, তবে সমস্যা আছে।",
  "Part of the system is unavailable.": "সিস্টেমের একটি অংশ কাজ করছে না।",
  "Complete shutdown or essential power unavailable.": "সিস্টেম পুরো বন্ধ বা জরুরি বিদ্যুৎ নেই।",
  "Choose the problem so we can prepare the right context.": "প্রাসঙ্গিক তথ্য প্রস্তুত করতে সমস্যাটি বেছে নিন।",
  "Prepare serial number, purchase information and clear evidence.": "সিরিয়াল নম্বর, ক্রয়ের তথ্য ও স্পষ্ট প্রমাণ প্রস্তুত করুন।",
  "Prepare order/invoice details and delivery information.": "অর্ডার / ইনভয়েস ও ডেলিভারির তথ্য প্রস্তুত রাখুন।",
  "Contact Desh Solar promptly; if there is an electrical hazard, prioritize safety and qualified assistance.": "দ্রুত দেশ সোলারের সঙ্গে যোগাযোগ করুন; বৈদ্যুতিক বিপদ থাকলে নিরাপত্তা ও দক্ষ কারিগরের সহায়তাকে অগ্রাধিকার দিন।",
  "Complete product details, safe quick checks and evidence before contacting support.": "সহায়তার আগে পণ্যের তথ্য, নিরাপদ পর্যবেক্ষণ ও প্রমাণ সংগ্রহ করুন।",
  "No description yet.": "এখনও বিবরণ দেওয়া হয়নি।",
  "Not provided": "তথ্য দেওয়া হয়নি",
  "Complete solar/backup system appears unavailable.": "সম্পূর্ণ সোলার / ব্যাকআপ সিস্টেম কাজ করছে না।",
  "Battery state is not increasing as expected.": "ব্যাটারির চার্জ প্রত্যাশামতো বাড়ছে না।",
  "Product or battery is not charging as expected.": "পণ্য বা ব্যাটারি প্রত্যাশামতো চার্জ হচ্ছে না।",
  "Want an update about an order.": "অর্ডারের হালনাগাদ তথ্য জানতে চান।",
  "Need help selecting a panel.": "প্যানেল নির্বাচন করতে সহায়তা দরকার।",
  "Need help selecting an inverter.": "ইনভার্টার নির্বাচন করতে সহায়তা দরকার।",
  "Need help selecting storage.": "ব্যাটারি সংরক্ষণ ব্যবস্থা নির্বাচন করতে সহায়তা দরকার।",
  "Product support, solar-system troubleshooting, warranty guidance, installation help and order assistance—all routed through one structured support experience.": "পণ্য সহায়তা, সোলার সিস্টেমের সমস্যা, ওয়ারেন্টি, স্থাপন ও অর্ডার সংক্রান্ত সব প্রশ্নের জন্য একটি সমন্বিত সহায়তা ব্যবস্থা।",
  "Technical issues, warranty requests, installation questions and delivery problems need different information. Choose the closest path and the support flow adapts automatically.": "কারিগরি সমস্যা, ওয়ারেন্টি, স্থাপন এবং ডেলিভারির প্রশ্নে আলাদা তথ্য দরকার হয়। আপনার প্রয়োজনের সঙ্গে মিলে এমন সহায়তার ধরন বেছে নিন।",
  "The options change automatically based on the support type selected above.": "ওপরে বেছে নেওয়া সহায়তার ধরন অনুযায়ী বিকল্পগুলো পরিবর্তিত হয়।",
  "Model and serial information can reduce repeated questions for technical and warranty support.": "মডেল ও সিরিয়াল নম্বর দিলে কারিগরি ও ওয়ারেন্টি সহায়তায় বারবার তথ্য দিতে হয় না।",
  "Exact error/status codes and when the issue started are often more useful than a long general explanation.": "দীর্ঘ বিবরণের চেয়ে সঠিক ত্রুটি কোড ও কখন সমস্যা শুরু হয়েছে তা বেশি উপযোগী।",
  "Selected files stay on your device. After the request is prepared, you can share them through your device’s share sheet.": "নির্বাচিত ফাইল আপনার ডিভাইসেই থাকবে। অনুরোধ প্রস্তুত হলে ডিভাইসের শেয়ার অপশন দিয়ে পাঠাতে পারবেন।",
  "Confirm the support summary, add your contact details and send the structured request to Desh Solar through WhatsApp.": "সহায়তার সারসংক্ষেপ যাচাই করুন, যোগাযোগের তথ্য দিন এবং WhatsApp-এর মাধ্যমে দেশ সোলারে অনুরোধ পাঠান।",
  "Complete system, inverter, battery, PV input or backup behavior.": "সম্পূর্ণ সিস্টেম, ইনভার্টার, ব্যাটারি, সোলার ইনপুট বা ব্যাকআপ সংক্রান্ত সমস্যা।",
  "Individual inverter, battery, panel, portable power or other equipment.": "আলাদা ইনভার্টার, ব্যাটারি, প্যানেল, পোর্টেবল পাওয়ার বা অন্যান্য সরঞ্জামের সমস্যা।",
  "Prepare product identity, purchase details and issue evidence for review.": "যাচাইয়ের জন্য পণ্যের পরিচয়, ক্রয়ের তথ্য এবং সমস্যার প্রমাণ প্রস্তুত করুন।",
  "Installation concern, maintenance request or site-performance question.": "স্থাপন, রক্ষণাবেক্ষণ বা স্থাপনার কার্যক্ষমতা নিয়ে প্রশ্ন।",
  "Order status, delivery, return/refund direction or receipt issue.": "অর্ডারের অবস্থা, ডেলিভারি, ফেরত / টাকা ফেরত বা রসিদের সমস্যা।",
  "Help choosing a panel, inverter, battery or complete system.": "প্যানেল, ইনভার্টার, ব্যাটারি বা সম্পূর্ণ সিস্টেম বেছে নেওয়ার সহায়তা।",
  "No. Do not open energized or sealed battery/inverter equipment.": "না। বিদ্যুৎ সংযুক্ত বা সিল করা ব্যাটারি / ইনভার্টার খুলবেন না।",
  "Why is model/BMS information useful?": "মডেল / BMS তথ্য কেন দরকার?",
  "Why record the exact error code?": "সঠিক ত্রুটি কোড কেন লিখবেন?",
  "Why can generation change?": "বিদ্যুৎ উৎপাদন কেন পরিবর্তিত হয়?",
  "What should I prepare for warranty review?": "ওয়ারেন্টি যাচাইয়ের জন্য কী প্রস্তুত রাখব?",
  "Do you deliver outside Dhaka?": "ঢাকার বাইরেও কি ডেলিভারি হয়?",
  "Are products genuine?": "পণ্যগুলো কি আসল?",
  "When is support available?": "কখন সহায়তা পাওয়া যায়?",
  "System has power but loads are not receiving AC output.": "সিস্টেমে বিদ্যুৎ আছে, কিন্তু সংযুক্ত যন্ত্রে এসি আউটপুট পৌঁছাচ্ছে না।",
  "PV input appears absent or unexpectedly low.": "সোলার প্যানেল থেকে ইনপুট পাওয়া যাচ্ছে না অথবা অস্বাভাবিকভাবে কম।",
  "System is generating but performance seems lower than expected.": "সিস্টেম বিদ্যুৎ উৎপাদন করছে, কিন্তু উৎপাদন প্রত্যাশার চেয়ে কম।",
  "System operates but monitoring or communication is unavailable.": "সিস্টেম চলছে, কিন্তু মনিটরিং বা যোগাযোগ ব্যবস্থা কাজ করছে না।",
  "The individual product appears completely off.": "নির্দিষ্ট পণ্যটি সম্পূর্ণ বন্ধ বলে মনে হচ্ছে।",
  "A display or app shows an error, alarm or warning.": "ডিসপ্লে বা অ্যাপে ত্রুটি, অ্যালার্ম বা সতর্কবার্তা দেখা যাচ্ছে।",
  "Product is on but not providing expected output.": "পণ্যটি চালু আছে, কিন্তু প্রত্যাশিত আউটপুট দিচ্ছে না।",
  "Wi-Fi, Bluetooth, app or monitoring is not working.": "Wi-Fi, Bluetooth, অ্যাপ বা মনিটরিং কাজ করছে না।",
  "The issue does not match the common categories.": "সমস্যাটি সাধারণ কোনো শ্রেণিতে পড়ছে না।",
  "Product is no longer operating as expected.": "পণ্যটি আগের মতো কাজ করছে না।",
  "Product works but performance appears abnormal.": "পণ্যটি চলছে, কিন্তু কার্যক্ষমতা অস্বাভাবিক মনে হচ্ছে।",
  "Visible product issue may require review.": "পণ্যের দৃশ্যমান সমস্যাটি যাচাই করা দরকার হতে পারে।",
  "Need guidance about warranty information or documentation.": "ওয়ারেন্টি তথ্য বা কাগজপত্র সম্পর্কে নির্দেশনা দরকার।",
  "Prepare product and purchase information for review.": "যাচাইয়ের জন্য পণ্য ও ক্রয়ের তথ্য প্রস্তুত রাখুন।",
  "Concern with system installation or site work.": "সিস্টেম স্থাপন বা স্থাপনস্থলের কাজ নিয়ে সমস্যা।",
  "Need inspection or maintenance guidance.": "পরিদর্শন বা রক্ষণাবেক্ষণ সম্পর্কে নির্দেশনা দরকার।",
  "Visible cable-routing, mounting or structure concern.": "দৃশ্যমান তারের সংযোগপথ, মাউন্টিং বা কাঠামোগত সমস্যা।",
  "System works but performance differs from expectation.": "সিস্টেম চলছে, কিন্তু কার্যক্ষমতা প্রত্যাশামতো নয়।",
  "Want to modify or expand an installed system.": "স্থাপিত সিস্টেমে পরিবর্তন বা সম্প্রসারণ করতে চান।",
  "Delivery has not arrived within expected timeframe.": "প্রত্যাশিত সময়ের মধ্যে পণ্য পৌঁছায়নি।",
  "Delivered item appears incorrect or damaged.": "পৌঁছানো পণ্যটি ভুল বা ক্ষতিগ্রস্ত মনে হচ্ছে।",
  "Need current return/refund direction.": "পণ্য ফেরত বা অর্থ ফেরতের বর্তমান নিয়ম জানতে চান।",
  "Need help with purchase documentation.": "ক্রয়ের কাগজপত্র নিয়ে সহায়তা দরকার।",
  "Want a complete-system recommendation.": "সম্পূর্ণ সোলার সিস্টেমের সুপারিশ চান।",
  "Want to understand whether products should be evaluated together.": "পণ্যগুলোর পারস্পরিক সামঞ্জস্য যাচাই করতে চান।",
  "Record battery/BMS display status": "ব্যাটারি / BMS ডিসপ্লের অবস্থা লিখুন",
  "Note status text/code without opening the enclosure.": "কভার না খুলেই দেখানো অবস্থা বা কোড লিখে রাখুন।",
  "Confirm whether normal battery indicators are powered": "ব্যাটারির স্বাভাবিক নির্দেশক বাতিগুলো চালু আছে কি না দেখুন",
  "Observation only.": "শুধু নিরাপদে পর্যবেক্ষণ করুন।",
  "Record inverter battery status": "ইনভার্টারে ব্যাটারির অবস্থা লিখুন",
  "If visible in the normal display/app.": "স্বাভাবিক ডিসপ্লে বা অ্যাপে দেখা গেলে লিখুন।",
  "Take a clear product-label photo": "পণ্যের লেবেলের স্পষ্ট ছবি তুলুন",
  "Model and serial help identify the product.": "মডেল ও সিরিয়াল নম্বর পণ্য শনাক্ত করতে সহায়তা করে।",
  "Record exact inverter error/status code": "ইনভার্টারের সঠিক ত্রুটি / স্ট্যাটাস কোড লিখুন",
  "Use the normal display/app only.": "শুধু স্বাভাবিক ডিসপ্লে বা অ্যাপ ব্যবহার করুন।",
  "Note whether the display is powered": "ডিসপ্লে চালু আছে কি না লিখুন",
  "Helps separate monitoring/output from shutdown issues.": "মনিটরিং / আউটপুটের সমস্যা ও বন্ধ থাকার সমস্যা আলাদা করতে সাহায্য করে।",
  "Record PV, battery and AC status shown normally": "ডিসপ্লেতে দেখানো PV, ব্যাটারি ও AC অবস্থা লিখুন",
  "Take a photo of the inverter label": "ইনভার্টারের লেবেলের ছবি তুলুন",
  "Useful for model/serial identification.": "মডেল / সিরিয়াল শনাক্ত করতে সহায়ক।",
  "Note approximate time and weather": "আনুমানিক সময় ও আবহাওয়া লিখুন",
  "Solar output naturally changes with irradiance.": "সূর্যের আলোর তীব্রতা অনুযায়ী সোলার আউটপুট পরিবর্তিত হয়।",
  "Record PV power shown by the normal interface": "স্বাভাবিক ডিসপ্লেতে দেখানো PV পাওয়ার লিখুন",
  "Do not access PV wiring.": "PV তার বা সংযোগ স্পর্শ করবেন না।",
  "Observe visible shading from a safe location": "নিরাপদ স্থান থেকে দৃশ্যমান ছায়া পর্যবেক্ষণ করুন",
  "Trees/buildings can affect generation.": "গাছ বা ভবনের ছায়ায় উৎপাদন কমতে পারে।",
  "Take a monitoring screenshot": "মনিটরিং স্ক্রিনশট নিন",
  "Time-stamped performance context can help.": "সময়সহ কার্যক্ষমতার তথ্য সহায়ক হতে পারে।",
  "Prepare order/invoice number": "অর্ডার / ইনভয়েস নম্বর প্রস্তুত রাখুন",
  "Helps locate the transaction.": "লেনদেন খুঁজে পেতে সাহায্য করে।",
  "Confirm delivery phone and district": "ডেলিভারির ফোন নম্বর ও জেলা নিশ্চিত করুন",
  "Useful for delivery questions.": "ডেলিভারির প্রশ্নে সহায়ক।",
  "Photograph packaging if visibly damaged": "প্যাকেট ক্ষতিগ্রস্ত হলে ছবি তুলুন",
  "Preserve evidence before unpacking.": "প্যাকেট খোলার আগে প্রমাণ সংরক্ষণ করুন।",
  "Keep original packaging/documents": "মূল প্যাকেট ও কাগজপত্র রাখুন",
  "Can matter for return/warranty review.": "পণ্য ফেরত বা ওয়ারেন্টি যাচাইয়ে দরকার হতে পারে।",
  "Record the exact symptom": "সমস্যার সুনির্দিষ্ট লক্ষণ লিখুন",
  "What changed and when?": "কী পরিবর্তন হয়েছে এবং কখন?",
  "Record any error/status code": "যেকোনো ত্রুটি / স্ট্যাটাস কোড লিখুন",
  "Exact codes are useful.": "সঠিক কোডগুলো গুরুত্বপূর্ণ।",
  "Prepare model and serial if available": "থাকলে মডেল ও সিরিয়াল নম্বর প্রস্তুত করুন",
  "Helps identify the correct path.": "উপযুক্ত সহায়তার পথ শনাক্ত করতে সাহায্য করে।",
  "Take a clear display/product-label photo": "ডিসপ্লে / পণ্যের লেবেলের স্পষ্ট ছবি তুলুন",
  "Do not open equipment.": "যন্ত্রপাতি খুলবেন না।",
  "0 files": "০টি ফাইল",
  "0 completed": "০টি সম্পন্ন",
};

const reversed = new Map<string, string>();
for (const [english, bangla] of Object.entries(messages)) {
  if (!reversed.has(bangla)) reversed.set(bangla, english);
}
const digits = "০১২৩৪৫৬৭৮৯";
const bnDigits = (value: string) => value.replace(/[0-9]/g, (digit) => digits[Number(digit)]);

function translateLabel(value: string, isBn: boolean): string {
  const whitespace = value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!whitespace) return value;
  const [, first, content, last] = whitespace;
  if (!isBn) {
    const english = reversed.get(content);
    if (english) return first + english + last;
    const stepBn = content.match(/^ধাপ ([০-৯]+) \/ ৬$/);
    if (stepBn) {
      const n = stepBn[1].replace(/[০-৯]/g, ch => String(digits.indexOf(ch)));
      return first + `Step ${n} of 6` + last;
    }
    return value;
  }
  const exact = messages[content];
  if (exact) return first + exact + last;
  const step = content.match(/^Step (\d+) of 6$/);
  if (step) return first + `ধাপ ${bnDigits(step[1])} / ৬` + last;
  const files = content.match(/^(\d+) files?$/);
  if (files) return first + `${bnDigits(files[1])}টি ফাইল` + last;
  const done = content.match(/^(\d+) completed$/);
  if (done) return first + `${bnDigits(done[1])}টি সম্পন্ন` + last;
  if (/^\d{2}$/.test(content)) return first + bnDigits(content) + last;
  return value;
}

export function useCustomerSupportLocalization(rootRef: RefObject<HTMLDivElement | null>) {
  const { locale } = useLocale();
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const isBn = locale === "bn";
    const originals = new WeakMap<Text, string>();
    const placeholderOriginal = new WeakMap<HTMLElement, string>();

    const apply = () => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const parent = textNode.parentElement;
        if (!parent || parent.closest("script,style,textarea,input,[contenteditable='true']")) continue;
        // Never alter the selectable option's underlying value.
        if (parent.tagName === "OPTION" && !(parent as HTMLOptionElement).hasAttribute("value")) continue;
        const current = textNode.nodeValue ?? "";
        const original = originals.get(textNode);
        if (original === undefined || (current !== original && current !== translateLabel(original, true))) {
          originals.set(textNode, current);
        }
        const source = originals.get(textNode) ?? current;
        const next = translateLabel(source, isBn);
        if (current !== next) textNode.nodeValue = next;
      }
      for (const field of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[placeholder],textarea[placeholder]")) {
        const current = field.placeholder;
        const previous = placeholderOriginal.get(field);
        if (previous === undefined || (current !== previous && current !== translateLabel(previous, true))) {
          placeholderOriginal.set(field, current);
        }
        const original = placeholderOriginal.get(field) ?? current;
        const next = translateLabel(original, isBn);
        if (current !== next) field.placeholder = next;
      }
    };
    apply();
    const observer = new MutationObserver(() => apply());
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => {
      observer.disconnect();
      // Before switching modes React will reconcile the latest text. No form values are changed.
    };
  }, [locale, rootRef]);
  return locale;
}

// Directly render dynamic labels without touching state keys or submitted data.
export function supportVisibleText(value: string, locale: string): string {
  return translateLabel(value, locale === "bn");
}

export function supportVisibleCount(count: number, kind: "files" | "completed", locale: string): string {
  if (locale !== "bn") return kind === "files" ? `${count} file${count === 1 ? "" : "s"}` : `${count} completed`;
  return kind === "files" ? `${bnDigits(String(count))}টি ফাইল` : `${bnDigits(String(count))}টি সম্পন্ন`;
}
