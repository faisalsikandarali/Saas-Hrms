import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np
import os

os.makedirs('synopsis_assets', exist_ok=True)
plt.rcParams['font.sans-serif'] = 'Arial'
plt.rcParams['font.family'] = 'sans-serif'

# -------------------------------------------------------------
# 1. Master SaaS Architecture Diagram
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 6.5), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# Title
ax.text(50, 96, "Figure 5.1: Master Multi-Tenant Cloud SaaS Architecture of HREVIA", 
        fontsize=12, fontweight='bold', ha='center', color='#1E293B')

# Layer 1: Client Access Tier
rect1 = patches.FancyBboxPatch((4, 78), 92, 14, boxstyle="round,pad=1", ec="#3B82F6", fc="#EFF6FF", lw=1.5)
ax.add_patch(rect1)
ax.text(6, 88, "CLIENT ACCESS TIER (PORT 5173)", fontsize=9, fontweight='bold', color="#1D4ED8")
clients = ["Public Web (Landing / Book Demo)", "Company Admin Portal", "Department Manager Terminal", "Employee Self-Service", "Biometric Camera Kiosks"]
for i, c in enumerate(clients):
    sub = patches.FancyBboxPatch((6 + i*18, 80), 16.5, 6.5, boxstyle="round,pad=0.5", ec="#93C5FD", fc="#FFFFFF", lw=1)
    ax.add_patch(sub)
    ax.text(14.25 + i*18, 83.2, c, fontsize=7, ha='center', va='center', color="#1E3A8A", wrap=True)

# Arrow 1->2
ax.annotate('', xy=(50, 69), xytext=(50, 77), arrowprops=dict(arrowstyle="<->", color="#2563EB", lw=2))
ax.text(52, 73, "HTTPS / REST / JSON / JWT", fontsize=7.5, color="#1E40AF", fontweight='bold')

# Layer 2: Frontend & Microservices Tier
rect2 = patches.FancyBboxPatch((4, 46), 44, 21, boxstyle="round,pad=1", ec="#10B981", fc="#ECFDF5", lw=1.5)
ax.add_patch(rect2)
ax.text(6, 64, "REACT 18 PRESENTATION TIER (VITE)", fontsize=8.5, fontweight='bold', color="#047857")
fe_boxes = ["React Router v6 (RBAC Protected Routes)", "AuthContext & Global JWT State", "Tailwind CSS & Recharts Dashboard", "Client-Side jsPDF Engine (Payslips)"]
for j, fb in enumerate(fe_boxes):
    sub = patches.FancyBboxPatch((6, 59 - j*4), 40, 3.2, boxstyle="square,pad=0.2", ec="#A7F3D0", fc="#FFFFFF", lw=0.8)
    ax.add_patch(sub)
    ax.text(26, 60.6 - j*4, fb, fontsize=6.8, ha='center', va='center', color="#064E3B")

# Python Face Service
rect_py = patches.FancyBboxPatch((52, 46), 44, 21, boxstyle="round,pad=1", ec="#8B5CF6", fc="#F5F3FF", lw=1.5)
ax.add_patch(rect_py)
ax.text(54, 64, "AI BIOMETRIC MICROSERVICE (FASTAPI :8001)", fontsize=8.5, fontweight='bold', color="#6D28D9")
py_boxes = ["Webcam Video Stream Handler (OpenCV)", "Face Landmark Extraction (HOG/dlib)", "128-d Vector Encoding & Matching Engine", "Euclidean Distance Matcher (< 0.6 threshold)"]
for k, pb in enumerate(py_boxes):
    sub = patches.FancyBboxPatch((54, 59 - k*4), 40, 3.2, boxstyle="square,pad=0.2", ec="#DDD6FE", fc="#FFFFFF", lw=0.8)
    ax.add_patch(sub)
    ax.text(74, 60.6 - k*4, pb, fontsize=6.8, ha='center', va='center', color="#4C1D95")

# Layer 3: Core API Tier
rect3 = patches.FancyBboxPatch((4, 20), 92, 21, boxstyle="round,pad=1", ec="#F59E0B", fc="#FFFBEB", lw=1.5)
ax.add_patch(rect3)
ax.text(6, 38, "NODE.JS & EXPRESS CORE APPLICATION SERVER (PORT 5000)", fontsize=8.5, fontweight='bold', color="#B45309")

be_modules = [
    ("Tenant Provisioner", "1-Click Client Onboarding"),
    ("Attendance Engine", "Shifts, Late, Overtime 1.5x/2x"),
    ("Leave Management", "Multi-Level Approvals (L1/L2)"),
    ("Dynamic Payroll", "Tax Slabs, PF, Overtime Sync"),
    ("PMS & Goals", "KRAs, KPIs, 360 Reviews, PIP"),
    ("Security & Audit", "JWT Interceptor, AuditLog")
]
for m, (title, subtext) in enumerate(be_modules):
    col = m % 3
    row = m // 3
    sub = patches.FancyBboxPatch((6 + col*30, 31 - row*7), 28, 5.5, boxstyle="round,pad=0.3", ec="#FDE68A", fc="#FFFFFF", lw=0.8)
    ax.add_patch(sub)
    ax.text(20 + col*30, 34.2 - row*7, title, fontsize=7.2, fontweight='bold', ha='center', color="#92400E")
    ax.text(20 + col*30, 31.8 - row*7, subtext, fontsize=6.2, ha='center', color="#78350F")

# Layer 4: Multi-Tenant Database
rect4 = patches.FancyBboxPatch((4, 3), 92, 13, boxstyle="round,pad=1", ec="#475569", fc="#F8FAFC", lw=1.5)
ax.add_patch(rect4)
ax.text(6, 13, "MONGODB PERSISTENCE LAYER (MULTI-TENANT ROW-LEVEL ISOLATION)", fontsize=8.5, fontweight='bold', color="#1E293B")
db_collections = ["Organizations & Subscriptions", "Users & Employees (360)", "Shifts & Attendance Logs", "Leaves & Leave Balances", "Salary & Payroll Records", "Goals, KPIs & PIPs", "AuditLog & Notification Trail"]
for n, db in enumerate(db_collections):
    sub = patches.FancyBboxPatch((6 + n*13, 5), 12.2, 5.5, boxstyle="square,pad=0.2", ec="#CBD5E1", fc="#FFFFFF", lw=0.8)
    ax.add_patch(sub)
    ax.text(12.1 + n*13, 7.8, db, fontsize=5.8, ha='center', va='center', color="#334155", wrap=True)

# Connecting arrows
ax.annotate('', xy=(50, 42), xytext=(50, 45), arrowprops=dict(arrowstyle="->", color="#059669", lw=1.5))
ax.annotate('', xy=(50, 17), xytext=(50, 19), arrowprops=dict(arrowstyle="->", color="#D97706", lw=1.5))

plt.tight_layout()
plt.savefig('synopsis_assets/fig1_saas_architecture.png', dpi=300)
plt.close()
print("Saved fig1_saas_architecture.png")

# -------------------------------------------------------------
# 2. Level 0 DFD (Context Diagram)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(9, 6), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

ax.text(50, 95, "Figure 6.1: Context Data Flow Diagram (DFD Level 0) of HREVIA", 
        fontsize=12, fontweight='bold', ha='center', color='#1E293B')

# Central Process
center = patches.Circle((50, 50), 16, ec="#2563EB", fc="#EFF6FF", lw=2)
ax.add_patch(center)
ax.text(50, 52, "0.0\nHREVIA Multi-Tenant\nSaaS HRMS Platform", fontsize=9, fontweight='bold', ha='center', va='center', color="#1E3A8A")

# Entities
entities = [
    ("Potential Client", 15, 80, ["Book Demo Request", "Demo Confirmation"]),
    ("SaaS SuperAdmin", 85, 80, ["Provision Organization", "System Reports & Status"]),
    ("Company Admin", 15, 20, ["Company Config & Shifts", "Workforce Directory"]),
    ("Attendance Kiosk / Camera", 85, 20, ["Live Face Frame", "Punch Verification"]),
    ("Department Manager", 15, 50, ["L1 Leave Approval", "Team Attendance & Reviews"]),
    ("Employee", 85, 50, ["Leave Request / Goal", "Payslip Download / Punch Log"])
]

for name, x, y, labels in entities:
    box = patches.FancyBboxPatch((x-12, y-6), 24, 12, boxstyle="round,pad=0.5", ec="#0D9488", fc="#F0FDFA", lw=1.5)
    ax.add_patch(box)
    ax.text(x, y, name, fontsize=8, fontweight='bold', ha='center', va='center', color="#115E59")
    
    # Arrow to center
    if x < 50:
        ax.annotate('', xy=(38, 50 + (y-50)*0.5), xytext=(x+12, y), arrowprops=dict(arrowstyle="<->", color="#0284C7", lw=1.2))
        ax.text((x+12+38)/2, (y+50)/2 + 2, labels[0], fontsize=6, ha='center', color="#0369A1", backgroundcolor='#ffffff')
    else:
        ax.annotate('', xy=(62, 50 + (y-50)*0.5), xytext=(x-12, y), arrowprops=dict(arrowstyle="<->", color="#0284C7", lw=1.2))
        ax.text((x-12+62)/2, (y+50)/2 + 2, labels[0], fontsize=6, ha='center', color="#0369A1", backgroundcolor='#ffffff')

plt.tight_layout()
plt.savefig('synopsis_assets/fig2_dfd_level0.png', dpi=300)
plt.close()
print("Saved fig2_dfd_level0.png")

# -------------------------------------------------------------
# 3. Comprehensive ERD (MongoDB Schema)
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(11, 7.5), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

ax.text(50, 97, "Figure 7.1: Entity Relationship Diagram (ERD / Collection Schema)", 
        fontsize=12, fontweight='bold', ha='center', color='#1E293B')

nodes = {
    "Organization": (15, 82, ["_id (PK)", "name", "code", "size", "subscriptionStatus"]),
    "Subscription": (15, 58, ["_id (PK)", "organizationId (FK)", "plan", "maxSeats", "status"]),
    "Branch": (15, 34, ["_id (PK)", "organizationId (FK)", "name", "address", "geoCoordinates"]),
    "Department": (15, 12, ["_id (PK)", "organizationId (FK)", "branchId (FK)", "name", "managerId"]),
    
    "User": (45, 82, ["_id (PK)", "email", "passwordHash", "role", "organizationId (FK)"]),
    "Employee": (45, 52, ["_id (PK)", "userId (FK)", "employeeId", "organizationId (FK)", "shiftId (FK)"]),
    "Shift": (45, 20, ["_id (PK)", "organizationId (FK)", "name", "startTime", "endTime", "gracePeriod"]),
    
    "Attendance": (75, 82, ["_id (PK)", "employeeId (FK)", "date", "checkIn", "checkOut", "overtime"]),
    "Leave": (75, 58, ["_id (PK)", "employeeId (FK)", "leaveTypeId", "status", "approvals"]),
    "Payroll": (75, 34, ["_id (PK)", "employeeId (FK)", "basic", "allowances", "tax", "netPay"]),
    "Goal / KPI": (75, 12, ["_id (PK)", "employeeId (FK)", "title", "weightage", "progressScore"])
}

for entity, (x, y, attrs) in nodes.items():
    # Box header
    box_h = patches.FancyBboxPatch((x-10, y-1.5), 20, 5, boxstyle="square,pad=0", ec="#1E3A8A", fc="#2563EB", lw=1)
    ax.add_patch(box_h)
    ax.text(x, y+1, entity, fontsize=7.5, fontweight='bold', ha='center', va='center', color="#FFFFFF")
    
    # Body
    box_b = patches.FancyBboxPatch((x-10, y-10.5), 20, 9, boxstyle="square,pad=0", ec="#CBD5E1", fc="#F8FAFC", lw=1)
    ax.add_patch(box_b)
    for idx, att in enumerate(attrs):
        ax.text(x-9, y-3 - idx*1.6, f"• {att}", fontsize=6, color="#1E293B")

# Relationships lines
conns = [
    ("Organization", "Subscription"),
    ("Organization", "Branch"),
    ("Branch", "Department"),
    ("Organization", "User"),
    ("User", "Employee"),
    ("Shift", "Employee"),
    ("Employee", "Attendance"),
    ("Employee", "Leave"),
    ("Employee", "Payroll"),
    ("Employee", "Goal / KPI")
]

for e1, e2 in conns:
    x1, y1, _ = nodes[e1]
    x2, y2, _ = nodes[e2]
    ax.plot([x1, x2], [y1-5, y2+2], color="#64748B", lw=1, linestyle="--")

plt.tight_layout()
plt.savefig('synopsis_assets/fig3_erd.png', dpi=300)
plt.close()
print("Saved fig3_erd.png")

# -------------------------------------------------------------
# 4. Use Case Diagram
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 6.5), dpi=300)
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

ax.text(50, 96, "Figure 8.1: Unified Role-Based Use Case Diagram for HREVIA", 
        fontsize=12, fontweight='bold', ha='center', color='#1E293B')

# System Boundary
boundary = patches.FancyBboxPatch((28, 5), 44, 87, boxstyle="round,pad=1", ec="#334155", fc="#F8FAFC", lw=1.5)
ax.add_patch(boundary)
ax.text(50, 89, "HREVIA Multi-Tenant Platform Boundary", fontsize=8.5, fontweight='bold', ha='center', color="#1E293B")

# Use cases
use_cases = [
    ("Book Demo & Lead Pipeline", 50, 82),
    ("1-Click Tenant Provisioning", 50, 74),
    ("Manage Company Structure & Shifts", 50, 66),
    ("360° Employee Directory & Bulk Import", 50, 58),
    ("AI Face Scan Check-In & Check-Out", 50, 50),
    ("Multi-Level Leave Approval (L1/L2)", 50, 42),
    ("Process Monthly Payroll & Tax", 50, 34),
    ("Download PDF Payslip (jspdf)", 50, 26),
    ("Track Performance Goals & KPIs", 50, 18),
    ("Executive Analytics & Audit Trail", 50, 10)
]

for title, ux, uy in use_cases:
    ellipse = patches.Ellipse((ux, uy), 38, 5.5, ec="#0284C7", fc="#E0F2FE", lw=1)
    ax.add_patch(ellipse)
    ax.text(ux, uy, title, fontsize=7, ha='center', va='center', color="#0369A1", fontweight='bold')

# Actors
actors = [
    ("SaaS SuperAdmin", 12, 78, [0, 1, 9]),
    ("Company Admin / HR", 12, 38, [2, 3, 5, 6, 8, 9]),
    ("Dept Manager", 88, 62, [3, 5, 8]),
    ("Employee", 88, 28, [4, 5, 7, 8])
]

for aname, ax_pos, ay_pos, ucs in actors:
    # Stick figure head
    head = patches.Circle((ax_pos, ay_pos+5), 2.5, ec="#1E293B", fc="#FFFFFF", lw=1.5)
    ax.add_patch(head)
    # Body
    ax.plot([ax_pos, ax_pos], [ay_pos+2.5, ay_pos-3], color="#1E293B", lw=1.5)
    # Arms
    ax.plot([ax_pos-3, ax_pos+3], [ay_pos, ay_pos], color="#1E293B", lw=1.5)
    # Legs
    ax.plot([ax_pos, ax_pos-3], [ay_pos-3, ay_pos-7], color="#1E293B", lw=1.5)
    ax.plot([ax_pos, ax_pos+3], [ay_pos-3, ay_pos-7], color="#1E293B", lw=1.5)
    ax.text(ax_pos, ay_pos-10, aname, fontsize=7.5, fontweight='bold', ha='center', color="#0F172A")
    
    # Lines to use cases
    for u_idx in ucs:
        _, ux, uy = use_cases[u_idx]
        if ax_pos < 50:
            ax.plot([ax_pos+4, ux-19], [ay_pos, uy], color="#94A3B8", lw=0.8)
        else:
            ax.plot([ax_pos-4, ux+19], [ay_pos, uy], color="#94A3B8", lw=0.8)

plt.tight_layout()
plt.savefig('synopsis_assets/fig4_usecase.png', dpi=300)
plt.close()
print("Saved fig4_usecase.png")

# -------------------------------------------------------------
# 5. Gantt Chart Timeline
# -------------------------------------------------------------
fig, ax = plt.subplots(figsize=(10, 5), dpi=300)

tasks = [
    "1. SaaS Req. & Demo Pipeline Spec",
    "2. Multi-Tenant DB Schema & MongoDB Modeling",
    "3. Node.js Core Backend & Tenant Interceptor",
    "4. Python FastAPI AI Face Recognition Service",
    "5. React 18 Dashboards & RBAC Client Engine",
    "6. Payroll Engine, Tax Slabs & PDF Generator",
    "7. System Integration & Performance Testing",
    "8. Final Documentation & FYP Defense Prep"
]

start_weeks = [1, 3, 5, 8, 10, 13, 16, 18]
durations   = [3, 3, 4, 3,  4,  4,  3,  2]
colors = ['#3B82F6', '#6366F1', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#64748B']

y_pos = np.arange(len(tasks))
ax.barh(y_pos, durations, left=start_weeks, align='center', color=colors, alpha=0.85, edgecolor='#1E293B', height=0.55)

ax.set_yticks(y_pos)
ax.set_yticklabels(tasks, fontsize=8, fontweight='bold', color="#1E293B")
ax.invert_yaxis()
ax.set_xlabel("Project Timeline (Weeks)", fontsize=9, fontweight='bold', color="#1E293B")
ax.set_xlim(0, 21)
ax.set_xticks(range(1, 21))
ax.grid(axis='x', linestyle='--', alpha=0.6)

for i, (sw, dur) in enumerate(zip(start_weeks, durations)):
    ax.text(sw + dur/2, i, f"W{sw}-W{sw+dur-1}", va='center', ha='center', color='#FFFFFF', fontsize=7, fontweight='bold')

plt.title("Figure 11.1: Project Work Breakdown Schedule (WBS) & Gantt Timeline", fontsize=11, fontweight='bold', color="#1E293B", pad=12)
plt.tight_layout()
plt.savefig('synopsis_assets/fig5_gantt.png', dpi=300)
plt.close()
print("Saved fig5_gantt.png")
