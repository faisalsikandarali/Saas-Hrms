# HREVIA-X — FYP Viva & Defense Tayari Guide (Asaan Roman Urdu)
### Final Year Project (8th Semester) — Easy Memorization Notes

---

## 📑 Feharist (Table of Contents)
1. [Project Ka Asaan Intro (1 Minute Ki Elevator Pitch)](#1-project-ka-asaan-intro)
2. [HREVIA-X Naam Kyun Rakha?](#2-hrevia-x-naam-kyun-rakha)
3. [Ye Baqi Softwares Se Alag Kyun Hai? (USP)](#3-ye-baqi-softwares-se-alag-kyun-hai)
4. [4 Main Roles Kon Hain Aur Wo Kya Karte Hain?](#4-4-main-roles-kon-hain-aur-wo-kya-karte-hain)
5. [Tamam 10 Modules Aur Unka Asaan Kaam](#5-tamam-10-modules-aur-unka-asaan-kaam)
6. [Practical Operations: Attendance, Leave, Salary Aur Edit Permissions Ka Pura Scene](#6-practical-operations-attendance-leave-salary-aur-edit-permissions)
7. [AI Face Biometrics Kaise Kaam Karta Hai? (Anti-Spoofing)](#7-ai-face-biometrics-kaise-kaam-karta-hai)
8. [Security & Multi-Tenancy (Data Chori Ya Mix Kyun Nahi Hota?)](#8-security--multi-tenancy)
9. [Business & Sales Model (Kon Khareedega Aur Paisa Kaise Banega?)](#9-business--sales-model)
10. [Examiner Ke 6 Mushkil Sawalaat Aur Unke Pakkey Jawabaat](#10-examiner-ke-6-mushkil-sawalaat)
11. [Future Scope (Agley 6 Mahine Ka Plan)](#11-future-scope)

---

## 1. Project Ka Asaan Intro

### Examiner Poochay: "Bhai aapka project kya hai? Explain karo."
> **Aapka seedha aur confident jawab:**  
> "Sir, humara project **HREVIA-X** ek multi-tenant commercial SaaS HRMS software hai. Multi-tenant ka matlab yeh hai ke ek hi software instance par multiple alag alag companies (clients) apna pura HR operate kar sakti hain, aur kisi bhi company ka data doosri company ko show nahi hota.  
> Isme humne B2B sales pipeline se lekar 1-click company onboarding, camera se AI facial biometric attendance, shift scheduling, leave approval portal, automated monthly payroll generation, aur employee self-service dashboards banaye hain."

---

## 2. HREVIA-X Naam Kyun Rakha?

### Examiner Poochay: "Ye HREVIA-X naam kahan se aya? Iska matlab kya hai?"
* **HR:** Human Resources (Staff aur mulazmeen ka nizam).
* **EV:** **Evolution** (Purane paper aur register wale HR se modern cloud automation ki taraf safar).
* **I:** **Intelligence** (AI Face recognition aur smart salary calculations).
* **A:** **Architecture / Automation** (Mazboot aur scalable software design).
* **-X:** **Next-Gen / Extended Platform** (Iska matlab hai humara built-in AI assistant **EVIA-X** jo system mein har jagah madad karta hai).

---

## 3. Ye Baqi Softwares Se Alag Kyun Hai? (USP)

### Examiner Poochay: "Market mein to SAP, BambooHR, aur fingerprint wali machines pehle se hain, aapka software alag kyun hai?"
1. **No Machine Required (Zero Hardware Cost):** Fingerprint wali machine 40-50 hazar ki aati hai, kharab hoti hai, aur unglio ke nishan ghisne par kaam nahi karti. Humare software mein sirf laptop/mobile ke camera se AI face recognition hoti hai.
2. **Buddy-Punching Khatam:** Card swipe mein dost ek doosre ka card swipe kar dete the. AI Face attendance mein jab tak banda khud camera ke samne nahi aayega, attendance lag hi nahi sakti.
3. **Built-in Sales CRM & 1-Click Setup:** Normal software mein jab koi company khareedti hai toh developers ko 2 din lagte hain database setup karne mein. Humare software mein Sales team deal close karti hai aur Super Admin **1-click mein 2 second ke andar** nayi company ki saari settings, branch, aur admin account auto-generate kar deta hai.
4. **Sasti Pakistani Rupee (PKR) Pricing:** BambooHR ya Workday \$8 se \$15 dollar per user letay hain monthly (jo Pakistani company afford nahi kar sakti). Humne PKR 8,000, 18,000, aur 35,000 ke flat monthly packages rakhe hain.

---

## 4. 4 Main Roles Kon Hain Aur Wo Kya Karte Hain?

System mein **4 levels** hain:

```
1. SaaS Platform Super Admin (HREVIA-X Ka Asal Maalik)
       │
       ▼
2. Company Super Admin (Client Company Ka CEO / Director)
       │
       ▼
3. HR Manager (Jo Rozana Ka HR Kaam Karta Hai)
       │
       ▼
4. Employee (Company Ka Mulazim)
```

1. **SaaS Super Admin (`super_admin@hrms.com`):**
   * Ye pooray software ka maalik hai.
   * Check karta hai kitni companies chal rahi hain, total Monthly Revenue (MRR) kitna ban raha hai, aur naye client aane par 1-click se unhe software issue karta hai.
2. **Sales Agent (`sales@hrevia.com`):**
   * Nayi aane wali client leads ko handle karta hai, unhe demo dikhata hai, deal finalize karke SaaS Super Admin ko handover kar deta hai.
3. **Company Super Admin (`company_admin@hrms.com`):**
   * Jis company ne software khareeda (jaise TechCorp), uska maalik.
   * Ye company ki branches, departments, aur **HR Manager** ka account banata hai aur unka password set karta hai.
4. **HR Manager (`hr_manager@hrms.com`):**
   * Ye rozana ka kaam karta hai: naye mulazim add karta hai, facial enrollment link issue karta hai, chhuttiyan (leaves) approve karta hai, aur mahine ke aakhir mein payroll chala kar salaries finalize karta hai.
5. **Employee (`employee@hrms.com`):**
   * Apne dashboard par clock-in/out karta hai, chhutti apply karta hai, payslip download karta hai, aur apni profile photo/details update karta hai.

---

## 5. Tamam 10 Modules Aur Unka Asaan Kaam

### 1. Sales CRM Module (`/sales-portal`)
* **Kaam:** Leads ko manage karna.
* **Features:** 5 stages ka Kanban board (New $\rightarrow$ Contacted $\rightarrow$ Demo Booked $\rightarrow$ Won $\rightarrow$ Lost). Deal win hote hi Super Admin ke dashboard par handover alert chala jata hai.

### 2. SaaS Super Admin Hub (`/dashboard`)
* **Kaam:** Software ke maalik ka dashboard.
* **Features:** Live Monthly Revenue (MRR) in PKR, Database speed/latency check, aur **1-Click Tenant Provisioner** (jo nayi company ka branch, shift, IT dept aur admin user 2 second mein bana deta hai).

### 3. Company Admin Governance
* **Kaam:** Client company ke CEO ka portal.
* **Features:** Company details edit karna, HR Manager account banana, employees ka password reset karna agar wo bhool jayein, aur license limit check karna (e.g. 40/200 seats used).

### 4. AI Face Attendance & Shift Engine
* **Kaam:** Chehre se hazri (attendance) lagana.
* **Features:** Camera feed se face scan, 15 minute ka grace period, late aane par auto-deduction/flag, scheduled shift ke baad over-time ka auto-hisaab (1.5x regular, 2x double overtime), aur PDF reports.

### 5. Staff Directory (Mulazmeen Ka Record)
* **Kaam:** Tamam employees ki complete file.
* **Features:** ID, naam, phone, emergency contact, salary, profile photo upload jo har jagah show hoti hai, aur status (Face Active ya Face Pending badge).

### 6. Leave Portal (Chhuttiyon Ka Nizam)
* **Kaam:** Online chhutti apply aur approve karna.
* **Features:** Annual paid, sick, aur casual leaves ka hisaab. Kitni bachi hain (quota balance), do chhuttiyan aapas mein takrayein na (overlap check), aur HR ka 1-click Approve ya Reject button.

### 7. Automated Payroll & Salary Engine
* **Kaam:** Ek click par mahine ki salary calculate karna.
* **Features:** Basic salary + Allowances - Deductions + Overtime pay - Late/Unpaid chhutti ka jurmana. Salary calculate hote hi 1-click par professional **PDF Payslip** download ho jati hai.

### 8. Performance & Goals (Karkardagi Ka Jaiza)
* **Kaam:** Mulazim kaisa kaam kar raha hai.
* **Features:** Goal target vs current progress bar (%), KPIs scoring, aur manager ke 5-star ratings ($\star\star\star\star\star$) aur reviews.

### 9. Employee Self-Service (ESS)
* **Kaam:** Har mulazim ka apna private portal.
* **Features:** Screen ke upar bara **Clock In / Clock Out** button, personal profile photo upload, password change karna, aur purani payslips download karna.

### 10. System Settings & Governance
* **Kaam:** Company ki aam settings.
* **Features:** Pakistan ka timezone (`Asia/Karachi`), currency (`PKR`), fiscal year start (`July`), aur digital vault jahan CNIC, degree aur contracts mehfooz rehte hain.

---

## 6. Practical Operations: Attendance, Leave, Salary Aur Edit Permissions

*(Yeh wo hissa hai jahan se examiner sab se zyada cross-questions poochta hai)*

### 🕒 A. Attendance Ka Pura Scene:

#### 1. Attendance Lagti Kaise Hai?
* Employee office aata hai, camera ke samne khara hota hai ya apne dashboard par **Clock In** dabata hai.
* Camera live face scan karta hai; 1 second mein verify ho kar screen par `Present` ka green tick lag jata hai aur timestamp save ho jata hai.

#### 2. Late Aane Ka Kya Scene Hai? (Grace Period & Late Flag)
* Shift ka time misal ke taur par subah **9:00 AM** hai.
* System mein **15 minute ka Grace Period** set hai.
* Agar employee 9:14 AM par aaye toh wo **On-Time (Present)** count hoga.
* Agar wo **9:16 AM** par aaye toh system usse automatically **Late** mark kar dega aur uske 16 minute ka late time database mein log kar dega.

#### 3. Overtime Kaise Calculate Hota Hai?
* Shift total **9 ghante** ki hai (e.g. 9:00 AM se 6:00 PM).
* Agar employee shaam **8:00 PM** tak kaam karta hai, toh scheduled time ke baad ke **2 ghante** system automatically **Overtime** count karega.
* Is overtime ka rate standard salary se **1.5 guna (1.5x)** calculate hoga.

#### 4. "Agar banda check-out karna bhool jaye toh kya hoga?"
* Agar banda shaam ko baghair clock-out kiye ghar chala jaye, toh system us record par `Missing Checkout` ka flag laga deta hai.
* Agle din jab banda aayega toh system usse prompt karega ke kal ka checkout miss tha.
* Ye record HR ke portal par review ke liye chala jata hai.

#### 5. "Kya employee apni attendance khud change ya edit kar sakta hai?"
> **Examiner Trick:** Examiner puchega "Kya employee kal ki attendance khud theek kar sakta hai?"  
> **Jawab:**  
> **"Hargiz nahi! Employee ko attendance edit karne ki bilkul permission nahi hai."**  
> Employee sirf **Correction Request** bhej sakta hai ke "Sir kal light chali gayi thi ya camera disconnect tha, mera checkout 6:30 PM kar dein."  
> Ye request HR Manager ke dashboard par jati hai. **Sirf HR Manager** usse approve ya reject kar sakta hai.

---

### 🌴 B. Leave (Chhuttiyon) Ka Pura Scene:

#### 1. Chhuttiyon Ki Categories:
* **Annual Paid Leave:** Mahine/Saal ki pakki chhuttiyan (e.g. 14 din) jin par salary nahi kat-ti.
* **Sick / Medical Leave:** Bimari ki chhutti (e.g. 8 din).
* **Casual Leave:** Ghar ke zaroori kaam ke liye (e.g. 5 din).
* **Unpaid Leave:** Agar quota khatam ho jaye phir bhi chhutti kare toh us din ke paise kat-tay hain.

#### 2. Leave Apply Aur Quota Deduction Ka Cycle:
1. **Application:** Employee portal par jata hai, date select karta hai (e.g. 10 March se 12 March = 3 din), category chunta hai (Medical), aur reason likhta hai.
2. **Overlap Check:** System check karta hai ke kya inhi tareekhon par pehle se koi chhutti apply toh nahi hui? Agar hui ho toh foran error deta hai: *"Overlapping leave dates!"*
3. **Balance Freeze:** Jaise hi apply hota hai, status `Pending` ho jata hai.
4. **Approval / Rejection:**
   * HR Manager ya Department Manager portal par application dekhta hai.
   * Agar **Approve** kare $\rightarrow$ Employee ke 8 medical leaves mein se 3 din minus ho jate hain aur bache 5 din (`Remaining: 5`).
   * Agar **Reject** kare $\rightarrow$ Quota wapis pura ho jata hai aur employee ko reason show hota hai.

#### 3. Weekend (Hafta/Itwar) Ka Kya Scene Hai?
* Agar employee **Juma (Friday) se Peer (Monday)** tak chhutti apply kare (total 4 calendar din), toh system automatically beech ke Saturday aur Sunday ko nikal deta hai.
* Total leave sirf **2 din** count hogi, pooray 4 din nahi katenge!

#### 4. "Agar quota khatam ho jaye aur phir bhi chhutti kare toh kya hoga?"
* System us chhutti ko **Unpaid Leave** mark karega.
* Mahine ke aakhir mein payroll chalte waqt us din ki salary automatically deduct ho jayegi.

---

### 💰 C. Salary & Payroll Ka Pura Scene (Formula & Lifecycle):

#### 1. Salary Structure Kaisa Hota Hai?
Har employee ki salary mein 3 hissay hotay hain:
* **Basic Pay:** Misal ke taur par **PKR 60,000**
* **Allowances:**
  * House Rent: PKR 15,000
  * Medical: PKR 5,000
  * Transport: PKR 5,000
  * **Total Gross Salary:** PKR 85,000
* **Deductions:** Tax, Provident Fund, ya jurmana.

#### 2. Salary Calculation Ka Pura Formula:
$$\text{Per Day Salary} = \frac{\text{Gross Salary}}{30}$$
$$\text{Hourly Rate} = \frac{\text{Per Day Salary}}{8 \text{ hours}}$$
$$\text{Overtime Amount} = \text{Overtime Hours} \times (\text{Hourly Rate} \times 1.5)$$
$$\text{Leave Cut} = \text{Unpaid Chhutti Ke Din} \times \text{Per Day Salary}$$
$$\text{Net Salary} = \text{Gross Salary} + \text{Overtime Amount} - \text{Leave Cut} - \text{Taxes}$$

#### 3. Payroll Ka 3-Stage Lock System:
1. **Stage 1 (`Calculated`):** HR Manager mahine ki 28 tareekh ko **Process Payroll** dabata hai. System saari attendance, chhuttiyan aur overtime utha kar draft numbers calculate karta hai.
2. **Stage 2 (`Finalized`):** HR Manager figures ko verify karta hai aur **Finalize** kar deta hai. Finalize hote hi numbers lock ho jate hain taake koi baad mein manipulation na kar sake.
3. **Stage 3 (`Paid`):** Jab company bank se paise transfer kar deti hai, toh HR status ko **Paid** mark karta hai.
4. **Instant PDF Payslip:** Ek click par branded PDF payslip generate hoti hai jisme company ka logo, employee name, allowances aur net salary print hoti hai.

---

### 🔐 D. Kon Kya Edit Kar Sakta Hai? (Permissions Matrix)

Examiner puchega: *"System mein kis bande ko kis cheez ki access hai? Kya employee kisi doosre ki salary dekh sakta hai?"*

| Module / Action | SaaS Super Admin | Company Super Admin | HR Manager | Employee |
|---|:---:|:---:|:---:|:---:|
| **Nayi Company Register Karna** | ✅ Sirf Ye | ❌ | ❌ | ❌ |
| **Company Ka Legal Name & Code Badlna** | ❌ | ✅ Sirf Ye | ❌ | ❌ |
| **HR Manager Ka Account Banana** | ❌ | ✅ Sirf Ye | ❌ | ❌ |
| **Kisi Ka Bhi Password Reset Karna** | ❌ | ✅ (Company Admin) | ❌ | ❌ |
| **Staff Add/Edit/Delete Karna** | ❌ | ✅ View only | ✅ Full Control | ❌ |
| **Attendance Direct Edit / Override Karna** | ❌ | ❌ | ✅ Sirf HR | ❌ (Sirf Request) |
| **Leave Approve Ya Reject Karna** | ❌ | ❌ | ✅ Sirf HR / Manager | ❌ (Sirf Apply) |
| **Payroll Chalana Aur Payslip Banana** | ❌ | ✅ View Summary | ✅ Calculate & Finalize | ❌ (Sirf Apni Slip) |
| **Apna Phone, Address, Photo Update Karna** | ✅ | ✅ | ✅ | ✅ (Sirf Apna) |
| **Doosre Ki Salary / Details Dekhna** | ❌ | ❌ | ✅ | ❌ **Strictly Blocked** |

---

## 7. AI Face Biometrics Kaise Kaam Karta Hai?

### Examiner Poochay: "Face recognition ka technical process kya hai?"
1. **Enrollment (Pehli Baar Face Save Karna):**
   * HR Manager employee ko ek link bhejta hai.
   * Employee camera ke samne aata hai. Model face ko detect karke uske 128 khas points (eyes, nose, jawline) ko **128-dimensional mathematical vector (embeddings)** mein convert karke database mein save kar leta hai. (Raw photo save nahi hoti, math points save hote hain jo secure hain).
2. **Verification (Rozana Check-In):**
   * Employee rozana camera ke samne aata hai.
   * Camera live face ka naya vector nikalta hai.
   * System purane vector aur naye vector ke darmiyan fasla (**Euclidean Distance**) napta hai:
     $$\text{Distance} = \sqrt{\sum (v_1 - v_2)^2}$$
   * Agar distance 0.5 se kam ho, toh attendance lag jati hai aur check-in time note ho jata hai.

### Examiner Poochay: "Agar koi mobile mein photo ya video dikha kar attendance lagaye toh? (Anti-Spoofing)"
> **Jawab:**  
> "Sir, humare system mein **Liveness Detection** hai. Screen ka glare aur static 2D photo ka texture asli insani skin jaisa nahi hota. System micro-movement (palkon ka jhapakna aur face ka slight angle change) detect karta hai aur screen par photo dikhane par attendance reject kar deta hai."

---

## 8. Security & Multi-Tenancy

### Examiner Poochay: "Ek company ka data doosri company ko kyun nahi dikhta?"
> **Jawab:**  
> "Sir, humne **Logical Row-Level Isolation (Tenant Scoping)** implement kiya hai. Database ke har record mein `organization` ki ID locked hoti hai.  
> Jab koi user login karta hai, toh uske JWT Token mein uski apni company ki ID hoti hai. Backend par humara security middleware check karta hai ke user sirf apni hi company ka data query kar sake. Agar koi user URL mein doosri company ke employee ki ID likh bhi de, toh backend usse `404 Not Found` ya `403 Forbidden` block kar deta hai."

### Examiner Poochay: "Passwords kaise save kiye hain?"
> **Jawab:**  
> "Passwords kabhi bhi plain text mein save nahi hotay. Hum **Bcrypt** algorithm use karte hain with 10 salt rounds. Database ka admin bhi kisi user ka password nahi parh sakta."

---

## 9. Business & Sales Model

### Examiner Poochay: "Is software se paisa kaise banega? Market mein log kyun lenge?"
* **Target Audience:** Pakistan ke software houses, marketing agencies, distribution centres, aur private schools jin ke 20 se 200 mulazmeen hain.
* **Paisa Kamane Ka Tareeqa (MRR):**
  * Starter: **PKR 8,000 / month** (50 employees tak)
  * Growth: **PKR 18,000 / month** (200 employees tak)
  * Enterprise: **PKR 35,000 / month** (Unlimited seats)
* **Company Ko Kya Faida:** Company ko mehngi fingerprint machines nahi leni partin, proxy attendance se salary ka loss rukta hai, aur HR ka sara manual hisaab kitab automate ho jata hai.

---

## 10. Examiner Ke 6 Mushkil Sawalaat Aur Unke Pakkey Jawabaat

### Q1: "Aapne har company ke liye alag database kyun nahi banaya? Ek hi database mein sab kyun rakha?"
> **Jawab:**  
> "Sir, 3 bari wajuhaat hain:  
> 1. **Resource & RAM Cost:** Agar 100 companies hon toh 100 databases chalane se cloud hosting cost bohat barh jati hai. Shared DB bohot sasta aur fast rehta hai.  
> 2. **Instant 1-Click Provisioning:** Shared DB mein naye client ko onboard karte waqt database create karne ka time zaya nahi hota; record instantly insert hota hai aur company 2 second mein live ho jati hai.  
> 3. **Global MRR Analytics:** Super Admin ek single query se pooray platform ka live revenue aur health check kar sakta hai."

---

### Q2: "Agar judwa (twins) bhai aa jayein toh?"
> **Jawab:**  
> "Sir, model 128 unique geometric landmarks scan karta hai (chin curve, eye socket depth). Agar 99.9% identical twins hon jahan system confuse ho, toh system second verification ke taur par **Employee ID/PIN code** challenge mangta hai."

---

### Q3: "Agar internet chala jaye toh?"
> **Jawab:**  
> "System mein PWA cache framework hai. Camera live punches ko browser ki local encrypted storage (IndexedDB) mein save kar sakta hai. Jaise hi internet connect hota hai, background sync worker saari attendances cloud server par upload kar deta hai."

---

### Q4: "Aapka apna individual kaam kya tha is project mein?"
> **Jawab (Confidence ke sath bole):**  
> *"Sir, maine full-stack development ki hai:  
> 1. Backend par Node.js/Express ka multi-tenant architecture aur role security banayi.  
> 2. Frontend par React.js ke sath Super Admin, Sales Portal, aur HR ke glassmorphic dashboards banaye.  
> 3. AI Face Biometrics ki 128-dimensional embedding verification integrate ki.  
> 4. Sales CRM se 1-click tenant company provisioning ka automated workflow code kiya."*

---

### Q5: "Salary calculation ka formula kya hai?"
> **Jawab:**  
> $$\text{Net Salary} = \text{Basic Salary} + \text{Allowances} - \text{Deductions} + \text{Overtime Amount} - \text{Late/Unpaid Chhutti Ka Cut}$$

---

### Q6: "Agar ek company subscription ke paise na de toh kya hoga?"
> **Jawab:**  
> "Super Admin ke paas 1-click **Suspend** switch hai. Status `inactive` hote hi us company ke tamam accounts login hone se block ho jate hain jab tak wo renewal pay na karein."

---

## 11. Future Scope (Agley 6 Mahine Ka Plan)

1. **Physical Turnstile Hardware Device:** Raspberry Pi / ESP32 camera box jo factory ke gate par laga ho aur bina PC ke gate open kare.
2. **Predictive AI Flight Risk:** AI model jo attendance aur late aane ke pattern ko dekh kar HR ko pehle hi bata de ke kon sa employee company chhorne (resign karne) wala hai.
3. **Automated FBR Tax Slabs:** Pakistan FBR ke official annual tax slabs ke mutabiq payslip par tax auto-deduct ho sake.
4. **Mobile App With Geo-Fencing:** Android/iOS app jo tabhi attendance lagaye jab employee office ke 50 meters ke daire ke andar ho.
