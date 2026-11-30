"""
AnnadataAI - Professional Presentation Generator (12-Slide Academic & Industry Deck)
Generates: AnnadataAI_Project_Presentation_MSE2.pptx
Format: 16:9 Widescreen (13.333" x 7.5")
Theme: Nature-Inspired High-Tech Green (Matching AnnadataAI design system & provided MSE-2 PDF layout)
"""

import os
import sys
from pathlib import Path
import pptx
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# -------------------------------------------------------------
# DESIGN SYSTEM & COLOR PALETTE
# -------------------------------------------------------------
# Deep Dark Forest / Emerald Background
BG_DARK = RGBColor(7, 21, 12)          # #07150c
BG_DARK_CARD = RGBColor(14, 38, 23)     # #0e2617
BG_CARD_BORDER = RGBColor(30, 86, 48)   # #1e5630
BG_CARD_HOVER = RGBColor(20, 54, 32)    # #143620

# Vibrant Accents
ACCENT_GREEN = RGBColor(34, 197, 94)    # #22c55e (Neon / Vivid Emerald)
ACCENT_MINT = RGBColor(74, 222, 128)    # #4ade80 (Mint Leaf)
ACCENT_GOLD = RGBColor(245, 158, 11)    # #f59e0b (Harvest Gold)
ACCENT_AMBER = RGBColor(217, 119, 6)    # #d97706
ACCENT_CYAN = RGBColor(6, 182, 212)     # #06b6d4 (Tech Cyan)

# Typography Colors
TEXT_WHITE = RGBColor(255, 255, 255)
TEXT_LIGHT = RGBColor(241, 245, 241)
TEXT_MUTED = RGBColor(148, 163, 184)    # #94a3b8
TEXT_SAGE = RGBColor(167, 243, 208)     # #a7f3d0

# Fonts
FONT_HEADING = 'Segoe UI'
FONT_BODY = 'Segoe UI'

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_FILE = str(BASE_DIR / "AnnadataAI_Project_Presentation_MSE2.pptx")
VIZ_DIR = BASE_DIR / "dataset" / "visualizations"
CONF_MATRIX_IMG = str(VIZ_DIR / "confusion_matrix.png")
TRAIN_HIST_IMG = str(VIZ_DIR / "training_history.png")
METRICS_IMG = str(VIZ_DIR / "per_class_metrics.png")
SAMPLE_IMG = str(VIZ_DIR / "sample_images.png")


def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Helper: Set dark solid background
    def apply_background(slide):
        bg = slide.shapes.add_shape(
            MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height
        )
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_DARK
        bg.line.fill.background()
        return bg

    # Helper: Add top header bar for content slides (Slides 2-12)
    def add_header(slide, slide_num_str, title_white, title_green, subtitle=None):
        # 1. Project Logo & Tagline (Left)
        logo_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(4.5), Inches(0.5))
        tf = logo_box.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        r1 = p.add_run()
        r1.text = "🌿 AnnadataAI "
        r1.font.name = FONT_HEADING
        r1.font.size = Pt(17)
        r1.font.bold = True
        r1.font.color.rgb = ACCENT_GREEN

        r2 = p.add_run()
        r2.text = "|  Intelligent Crop Disease & Farmer Companion"
        r2.font.name = FONT_BODY
        r2.font.size = Pt(11)
        r2.font.color.rgb = TEXT_MUTED

        # 2. Course & Exam Info (Right)
        course_box = slide.shapes.add_textbox(Inches(7.2), Inches(0.4), Inches(4.4), Inches(0.5))
        tf2 = course_box.text_frame
        tf2.margin_left = tf2.margin_top = tf2.margin_right = tf2.margin_bottom = 0
        p2 = tf2.paragraphs[0]
        p2.alignment = PP_ALIGN.RIGHT
        r_c1 = p2.add_run()
        r_c1.text = "MSE-2 Project Presentation  "
        r_c1.font.name = FONT_HEADING
        r_c1.font.size = Pt(11)
        r_c1.font.bold = True
        r_c1.font.color.rgb = TEXT_WHITE
        p2_sub = tf2.add_paragraph()
        p2_sub.alignment = PP_ALIGN.RIGHT
        r_c2 = p2_sub.add_run()
        r_c2.text = "AI Fundamentals & Python Programming"
        r_c2.font.name = FONT_BODY
        r_c2.font.size = Pt(9.5)
        r_c2.font.color.rgb = TEXT_MUTED

        # 3. Slide Number Badge (Top Right)
        badge = slide.shapes.add_shape(
            MSO_SHAPE.ROUNDED_RECTANGLE,
            Inches(11.85), Inches(0.42), Inches(0.7), Inches(0.4)
        )
        badge.fill.solid()
        badge.fill.fore_color.rgb = BG_DARK_CARD
        badge.line.color.rgb = ACCENT_GREEN
        badge.line.width = Pt(1)
        tf_b = badge.text_frame
        tf_b.vertical_anchor = MSO_ANCHOR.MIDDLE
        p_b = tf_b.paragraphs[0]
        p_b.alignment = PP_ALIGN.CENTER
        r_b = p_b.add_run()
        r_b.text = slide_num_str
        r_b.font.name = FONT_HEADING
        r_b.font.size = Pt(13)
        r_b.font.bold = True
        r_b.font.color.rgb = ACCENT_MINT

        # 4. Slide Title & Subhead
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.95), Inches(11.7), Inches(0.85))
        tf_t = title_box.text_frame
        tf_t.word_wrap = True
        tf_t.margin_left = tf_t.margin_top = tf_t.margin_right = tf_t.margin_bottom = 0
        p_t = tf_t.paragraphs[0]
        
        # Green bar prefix
        r_bar = p_t.add_run()
        r_bar.text = "▎ "
        r_bar.font.name = FONT_HEADING
        r_bar.font.size = Pt(26)
        r_bar.font.bold = True
        r_bar.font.color.rgb = ACCENT_GREEN

        r_tw = p_t.add_run()
        r_tw.text = title_white + " "
        r_tw.font.name = FONT_HEADING
        r_tw.font.size = Pt(26)
        r_tw.font.bold = True
        r_tw.font.color.rgb = TEXT_WHITE

        r_tg = p_t.add_run()
        r_tg.text = title_green
        r_tg.font.name = FONT_HEADING
        r_tg.font.size = Pt(26)
        r_tg.font.bold = True
        r_tg.font.color.rgb = ACCENT_MINT

        if subtitle:
            p_sub = tf_t.add_paragraph()
            p_sub.space_before = Pt(3)
            r_s = p_sub.add_run()
            r_s.text = subtitle
            r_s.font.name = FONT_BODY
            r_s.font.size = Pt(12)
            r_s.font.color.rgb = TEXT_MUTED

    # Helper: Create modern rounded card
    def add_card(slide, left, top, width, height, bg_color=BG_DARK_CARD, border_color=BG_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        card.line.color.rgb = border_color
        card.line.width = Pt(1.2)
        return card

    # =========================================================================
    # SLIDE 1: COVER / TITLE SLIDE
    # =========================================================================
    slide1 = prs.slides.add_slide(blank_layout)
    apply_background(slide1)

    # Top presentation category badge
    top_badge = slide1.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.6), Inches(4.8), Inches(0.4)
    )
    top_badge.fill.solid()
    top_badge.fill.fore_color.rgb = BG_DARK_CARD
    top_badge.line.color.rgb = BG_CARD_BORDER
    tf_top = top_badge.text_frame
    tf_top.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_top = tf_top.paragraphs[0]
    p_top.alignment = PP_ALIGN.CENTER
    r_top = p_top.add_run()
    r_top.text = "MSE-2 Project Presentation  |  AI Fundamentals & Python Programming"
    r_top.font.name = FONT_HEADING
    r_top.font.size = Pt(9.5)
    r_top.font.color.rgb = ACCENT_MINT

    # Big Title
    title_box = slide1.shapes.add_textbox(Inches(0.8), Inches(1.2), Inches(7.5), Inches(1.8))
    tf1 = title_box.text_frame
    tf1.word_wrap = True
    p1 = tf1.paragraphs[0]
    r_logo = p1.add_run()
    r_logo.text = "🌿 AnnadataAI"
    r_logo.font.name = FONT_HEADING
    r_logo.font.size = Pt(44)
    r_logo.font.bold = True
    r_logo.font.color.rgb = TEXT_WHITE

    # Tagline Pill
    tag_shape = slide1.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.2), Inches(6.8), Inches(0.5)
    )
    tag_shape.fill.solid()
    tag_shape.fill.fore_color.rgb = ACCENT_GREEN
    tag_shape.line.fill.background()
    tf_tag = tag_shape.text_frame
    tf_tag.vertical_anchor = MSO_ANCHOR.MIDDLE
    p_tag = tf_tag.paragraphs[0]
    p_tag.alignment = PP_ALIGN.CENTER
    r_tag = p_tag.add_run()
    r_tag.text = "Adaptive Crop Health, Disease Diagnosis & Farmer Advisory Companion"
    r_tag.font.name = FONT_HEADING
    r_tag.font.size = Pt(12)
    r_tag.font.bold = True
    r_tag.font.color.rgb = RGBColor(10, 30, 15)

    # Pitch description
    desc_box = slide1.shapes.add_textbox(Inches(0.8), Inches(2.85), Inches(6.8), Inches(1.2))
    tf_d = desc_box.text_frame
    tf_d.word_wrap = True
    p_d = tf_d.paragraphs[0]
    r_d = p_d.add_run()
    r_d.text = (
        "An AI-powered agricultural companion that provides instant foliar disease diagnosis "
        "from leaf photographs, calculates objective color-space severity, delivers ICAR-verified "
        "organic & chemical treatments, tracks crop recovery, and predicts localized weather risks "
        "for smallholder Indian farmers."
    )
    r_d.font.name = FONT_BODY
    r_d.font.size = Pt(12)
    r_d.font.color.rgb = TEXT_LIGHT

    # 4 Key Feature Badges (Horizontal Row)
    badges = [
        ("🔬", "Real-Time AI Diagnosis", "MobileNetV2 (94.05%)"),
        ("💊", "Verified Treatments", "ICAR & CIBRC Protocols"),
        ("🌦️", "Weather Disease Risk", "Open-Meteo Telemetry"),
        ("🗣️", "Vernacular Assistant", "Hindi & English Voice")
    ]
    card_w = Inches(1.6)
    card_gap = Inches(0.13)
    start_x = Inches(0.8)
    for i, (icon, title, sub) in enumerate(badges):
        x = start_x + i * (card_w + card_gap)
        c = add_card(slide1, x, Inches(4.15), card_w, Inches(1.1), BG_DARK_CARD, BG_CARD_BORDER)
        t_box = slide1.shapes.add_textbox(x, Inches(4.18), card_w, Inches(1.05))
        tf = t_box.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r_i = p.add_run()
        r_i.text = f"{icon}\n"
        r_i.font.size = Pt(16)
        r_t = p.add_run()
        r_t.text = f"{title}\n"
        r_t.font.name = FONT_HEADING
        r_t.font.size = Pt(9.5)
        r_t.font.bold = True
        r_t.font.color.rgb = TEXT_WHITE
        r_s = p.add_run()
        r_s.text = sub
        r_s.font.name = FONT_BODY
        r_s.font.size = Pt(8)
        r_s.font.color.rgb = ACCENT_MINT

    # Right Side Mockup Frame
    mock_card = add_card(slide1, Inches(8.0), Inches(1.15), Inches(4.55), Inches(4.1), BG_DARK_CARD, ACCENT_GREEN)
    mock_box = slide1.shapes.add_textbox(Inches(8.15), Inches(1.3), Inches(4.25), Inches(3.8))
    tf_m = mock_box.text_frame
    tf_m.word_wrap = True
    p_m1 = tf_m.paragraphs[0]
    p_m1.alignment = PP_ALIGN.CENTER
    r_m1 = p_m1.add_run()
    r_m1.text = "📱 LIVE RUNNING PROTOTYPE\n"
    r_m1.font.name = FONT_HEADING
    r_m1.font.size = Pt(13)
    r_m1.font.bold = True
    r_m1.font.color.rgb = ACCENT_MINT

    features_list = [
        ("🌿 Crop Focus", "Tomato (Solanum lycopersicum)"),
        ("🧠 Deep Learning", "MobileNetV2 Transfer Learning (94.05% Accuracy)"),
        ("🎨 Severity Engine", "OpenCV Excess Green (ExG) Segmentation"),
        ("⚡ Backend Pipeline", "Node.js (Port 5000) + Python FastAPI (Port 5001)"),
        ("🍃 Cloud Database", "MongoDB Atlas Replica Set (9 Collections)"),
        ("🧪 Clinical Triage", "5-Stage Agronomist Escalation Queue"),
        ("✅ Test Status", "100% Automated E2E Integration (20/20 Passed)")
    ]
    for k, v in features_list:
        p = tf_m.add_paragraph()
        p.space_before = Pt(3)
        r_k = p.add_run()
        r_k.text = f"• {k}: "
        r_k.font.name = FONT_HEADING
        r_k.font.size = Pt(9.5)
        r_k.font.bold = True
        r_k.font.color.rgb = TEXT_WHITE
        r_v = p.add_run()
        r_v.text = v
        r_v.font.name = FONT_BODY
        r_v.font.size = Pt(9)
        r_v.font.color.rgb = TEXT_SAGE

    # 3 Footer Metadata Cards
    foot_cards = [
        ("👥 Team Members", ["Rakshit Chauhan (Lead)", "AI / Full-Stack Developer", "B.Tech Computer Science", "Project Lead & ML Engineer"]),
        ("📘 Course & Domain", ["AI Fundamentals & Python Programming", "Agricultural AI & Computer Vision", "Semester Capstone Project", "Domain: Precision AgTech"]),
        ("📅 Evaluation Milestone", ["Mid-Semester Examination 2 (MSE-2)", "End-to-End System Demonstration", "Verified Model & Atlas Cloud DB", "Ready for Final ESE Roadmap"])
    ]
    fw = Inches(3.68)
    for i, (head, items) in enumerate(foot_cards):
        fx = Inches(0.8) + i * (fw + Inches(0.33))
        add_card(slide1, fx, Inches(5.5), fw, Inches(1.5), BG_DARK_CARD, BG_CARD_BORDER)
        fb = slide1.shapes.add_textbox(fx + Inches(0.15), Inches(5.55), fw - Inches(0.3), Inches(1.38))
        tff = fb.text_frame
        tff.word_wrap = True
        pf = tff.paragraphs[0]
        rf = pf.add_run()
        rf.text = head + "\n"
        rf.font.name = FONT_HEADING
        rf.font.size = Pt(11)
        rf.font.bold = True
        rf.font.color.rgb = ACCENT_MINT

        for it in items:
            pi = tff.add_paragraph()
            ri = pi.add_run()
            ri.text = f"• {it}"
            ri.font.name = FONT_BODY
            ri.font.size = Pt(9)
            ri.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 2: PROBLEM IDENTIFICATION
    # =========================================================================
    slide2 = prs.slides.add_slide(blank_layout)
    apply_background(slide2)
    add_header(
        slide2, "02", "Problem", "Identification",
        "Smallholder farmers struggle with devastating crop diseases, delayed diagnosis, and improper agrochemical usage."
    )

    # Left Context Card
    left_c = add_card(slide2, Inches(0.8), Inches(2.0), Inches(3.8), Inches(4.9), BG_DARK_CARD, ACCENT_GREEN)
    lt_box = slide2.shapes.add_textbox(Inches(0.95), Inches(2.15), Inches(3.5), Inches(4.6))
    lt_tf = lt_box.text_frame
    lt_tf.word_wrap = True
    
    lp1 = lt_tf.paragraphs[0]
    lr1 = lp1.add_run()
    lr1.text = "🌾 The Smallholder Reality\n\n"
    lr1.font.name = FONT_HEADING
    lr1.font.size = Pt(15)
    lr1.font.bold = True
    lr1.font.color.rgb = ACCENT_MINT

    context_points = [
        "In India, over 86% of farmers are smallholder cultivators cultivating less than 2 hectares of land.",
        "Foliar diseases such as Early Blight, Late Blight, and Bacterial Spot destroy 30% to 50% of annual tomato crop yield.",
        "Traditional agricultural extension officers are overwhelmed, leaving rural farming communities with zero timely scientific diagnostic support.",
        "Delayed action forces farmers into panic purchasing of toxic chemical cocktails, compounding financial debt and ecological degradation."
    ]
    for pt in context_points:
        p = lt_tf.add_paragraph()
        p.space_before = Pt(8)
        r = p.add_run()
        r.text = f"• {pt}"
        r.font.name = FONT_BODY
        r.font.size = Pt(10.5)
        r.font.color.rgb = TEXT_LIGHT

    # Right 5 Problem Cards
    problems = [
        ("⏳", "Delayed Disease Diagnosis", "Foliar blights spread across fields within 48-72h. By the time visual symptoms are identified by unassisted farmers, irreversible damage has occurred."),
        ("🧑‍🌾", "Severe Agronomist Deficit", "Severe shortage of agricultural extension experts in rural India (1 expert per 1,162 farmers). Remote villages have no access to clinical plant pathologists."),
        ("💊", "Blind Agrochemical Overuse", "Farmers spend ₹6,000-₹15,000/acre spraying ineffective chemical mixtures, accelerating pathogen resistance and destroying soil microflora."),
        ("🗣️", "Language & Literacy Gaps", "Scientific bulletins and CIBRC advisories are written in complex technical English, making them completely inaccessible to non-literate and vernacular farmers."),
        ("🌦️", "Microclimate & Weather Shocks", "Sudden unseasonal rain and humidity spikes (>80% RH) trigger rapid fungal spore germination without farmers receiving proactive risk warnings.")
    ]
    py = Inches(2.0)
    ph = Inches(0.9)
    pgap = Inches(0.1)
    for i, (icon, title, desc) in enumerate(problems):
        y = py + i * (ph + pgap)
        c = add_card(slide2, Inches(4.8), y, Inches(7.7), ph, BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide2.shapes.add_textbox(Inches(4.95), y + Inches(0.08), Inches(7.4), ph - Inches(0.15))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r_i = p.add_run()
        r_i.text = f"{icon}  "
        r_i.font.size = Pt(14)
        r_t = p.add_run()
        r_t.text = f"{title}: "
        r_t.font.name = FONT_HEADING
        r_t.font.size = Pt(11)
        r_t.font.bold = True
        r_t.font.color.rgb = ACCENT_MINT
        r_d = p.add_run()
        r_d.text = desc
        r_d.font.name = FONT_BODY
        r_d.font.size = Pt(9.5)
        r_d.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 3: PROPOSED SOLUTION
    # =========================================================================
    slide3 = prs.slides.add_slide(blank_layout)
    apply_background(slide3)
    add_header(
        slide3, "03", "Proposed", "Solution",
        "An adaptive, accessible agricultural intelligence platform that delivers sub-second disease diagnosis directly to farmers."
    )

    # Left Column: Solution Concept & Phone Card
    sol_c = add_card(slide3, Inches(0.8), Inches(2.0), Inches(4.5), Inches(4.9), BG_DARK_CARD, ACCENT_GREEN)
    st_box = slide3.shapes.add_textbox(Inches(1.0), Inches(2.15), Inches(4.1), Inches(4.6))
    st_tf = st_box.text_frame
    st_tf.word_wrap = True

    sp1 = st_tf.paragraphs[0]
    sr1 = sp1.add_run()
    sr1.text = "🌿 AnnadataAI Companion\n"
    sr1.font.name = FONT_HEADING
    sr1.font.size = Pt(16)
    sr1.font.bold = True
    sr1.font.color.rgb = ACCENT_MINT

    sp2 = st_tf.add_paragraph()
    sp2.space_before = Pt(4)
    sr2 = sp2.add_run()
    sr2.text = (
        "AnnadataAI transforms any smartphone into a clinical crop pathologist. "
        "By fusing state-of-the-art computer vision with certified agronomic knowledge, "
        "it bridges the gap between agricultural scientists and smallholder farmers."
    )
    sr2.font.name = FONT_BODY
    sr2.font.size = Pt(11)
    sr2.font.color.rgb = TEXT_LIGHT

    features_quick = [
        ("📸 Scan", "Instant leaf photograph upload via camera or gallery"),
        ("🧠 Classify", "MobileNetV2 neural classification across 4 tomato states"),
        ("🎨 Measure", "Color-space Excess Green (ExG) lesion necrosis severity %"),
        ("🧪 Prescribe", "ICAR & CIBRC verified chemical, organic & cultural remedies"),
        ("📈 Recover", "Longitudinal checkpoint logging & recovery delta tracking"),
        ("🌦️ Alert", "Live Open-Meteo microclimate fungal risk intelligence")
    ]
    for feat, sub in features_quick:
        p = st_tf.add_paragraph()
        p.space_before = Pt(4)
        rf = p.add_run()
        rf.text = f"• {feat}: "
        rf.font.name = FONT_HEADING
        rf.font.size = Pt(10)
        rf.font.bold = True
        rf.font.color.rgb = TEXT_WHITE
        rs = p.add_run()
        rs.text = sub
        rs.font.name = FONT_BODY
        rs.font.size = Pt(9.5)
        rs.font.color.rgb = TEXT_SAGE

    # Right 3 Pillar Cards (Novelty, Feasibility, Impact)
    pillars = [
        ("💡", "Novelty", "Context-Aware & Multi-Modal AgTech", [
            "Edge-optimized MobileNetV2 with depthwise separable convolutions for rural devices.",
            "Integrated color-space Excess Green (ExG) lesion severity segmentation (not just class names).",
            "Automated clinical triage: flags uncertain diagnoses (<60% confidence) for agronomist review.",
            "Bilingual voice assistant with native Web Speech STT/TTS in Hindi & English."
        ]),
        ("⚙️", "Feasibility", "Production-Buildable with Open-Source Tech", [
            "Zero expensive proprietary cloud APIs; built on open-source TensorFlow, FastAPI, and Node.js.",
            "Decoupled microservice architecture: Python AI server (port 5001) + Node API gateway (port 5000).",
            "Tested and validated against curated PlantDoc & PlantVillage open benchmark datasets.",
            "Live MongoDB Atlas cloud database with verified B-tree indexing across 9 collections."
        ]),
        ("👥", "Impact", "Socio-Economic & Ecological Benefits", [
            "Cuts crop destruction by up to 25% through early-stage disease detection within 24 hours.",
            "Saves ₹4,000-₹8,000 per acre by preventing unnecessary and ineffective pesticide spraying.",
            "Promotes biological and organic soil health using ICAR-recommended Trichoderma & Panchagavya.",
            "Democratizes precision agriculture for non-literate and vernacular farming families."
        ])
    ]
    ry = Inches(2.0)
    rh = Inches(1.53)
    rgap = Inches(0.15)
    for i, (icon, title, subtitle, bullets) in enumerate(pillars):
        y = ry + i * (rh + rgap)
        c = add_card(slide3, Inches(5.5), y, Inches(7.0), rh, BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide3.shapes.add_textbox(Inches(5.65), y + Inches(0.08), Inches(6.7), rh - Inches(0.16))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r_i = p.add_run()
        r_i.text = f"{icon}  "
        r_i.font.size = Pt(14)
        r_t = p.add_run()
        r_t.text = f"{title} — "
        r_t.font.name = FONT_HEADING
        r_t.font.size = Pt(12)
        r_t.font.bold = True
        r_t.font.color.rgb = ACCENT_MINT
        r_s = p.add_run()
        r_s.text = subtitle
        r_s.font.name = FONT_BODY
        r_s.font.size = Pt(10)
        r_s.font.color.rgb = TEXT_MUTED

        for b in bullets:
            pb = tf.add_paragraph()
            pb.space_before = Pt(1.5)
            rb = pb.add_run()
            rb.text = f"  ▸ {b}"
            rb.font.name = FONT_BODY
            rb.font.size = Pt(8.8)
            rb.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 4: TURNING CHALLENGES INTO PRACTICAL SOLUTIONS
    # =========================================================================
    slide4 = prs.slides.add_slide(blank_layout)
    apply_background(slide4)
    add_header(
        slide4, "04", "Turning Agricultural Challenges into", "Practical Solutions",
        "Directly mapping real-world farmer pain points to AnnadataAI automated engineering solutions."
    )

    # 4 Rows Mapping: Challenge -> AnnadataAI Response -> Key Benefits
    table_headers = [
        (Inches(0.8), Inches(3.4), "⚠️ Farmer Challenge"),
        (Inches(4.4), Inches(4.2), "🌿 AnnadataAI Response"),
        (Inches(8.8), Inches(3.7), "🎯 Direct Benefit")
    ]
    # Header Titles
    for x, w, title in table_headers:
        hb = slide4.shapes.add_textbox(x, Inches(1.95), w, Inches(0.35))
        tf = hb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = title
        r.font.name = FONT_HEADING
        r.font.size = Pt(12)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT

    rows = [
        ("Rapid Disease Spread", "Blight & spots destroy crops in 48-72 hours before farmers identify symptoms.",
         "Sub-Second MobileNetV2 Inference", "Upload photo -> Instant diagnosis in <450ms with confidence score and severity category.",
         "Immediate Field Intervention", "Prevents field-wide outbreak before necrotic decay spreads to stems & fruit."),
        ("No Agronomist Access", "Extension officers unreachable in remote villages during disease outbreaks.",
         "Automated Clinical Escalation", "Low-confidence (<60%) or complex cases automatically queued in Expert Review dashboard.",
         "Verified Expert Second Opinion", "Farmers receive clinical guidance from KVK agronomists without traveling."),
        ("Blind Chemical Abuse", "Farmers spray costly, toxic chemical cocktails that destroy soil and fail to cure.",
         "ICAR & CIBRC Treatment Engine", "Delivers verified organic (Trichoderma) & chemical (Mancozeb) dosages & spray intervals.",
         "Reduced Input Costs & Safety", "Saves ₹5,000+/acre in wasted pesticides while ensuring harvest food safety."),
        ("Language & Literacy Barriers", "English manuals and technical charts are unusable for non-literate farmers.",
         "Bilingual Voice & Chatbot Assistant", "Voice input (SpeechRecognition) & speech readout (SpeechSynthesis) in Hindi & English.",
         "Zero-Barrier Rural Adoption", "Every farmer can speak, listen, and understand plant protection protocols.")
    ]
    ry = Inches(2.35)
    rh = Inches(0.95)
    rgap = Inches(0.12)
    for i, (c_t, c_d, r_t, r_d, b_t, b_d) in enumerate(rows):
        y = ry + i * (rh + rgap)
        # Challenge Card
        c1 = add_card(slide4, Inches(0.8), y, Inches(3.4), rh, BG_DARK_CARD, RGBColor(180, 50, 50))
        t1 = slide4.shapes.add_textbox(Inches(0.9), y + Inches(0.06), Inches(3.2), rh - Inches(0.12))
        tf1 = t1.text_frame
        tf1.word_wrap = True
        tf1.margin_top = tf1.margin_bottom = tf1.margin_left = tf1.margin_right = 0
        p1 = tf1.paragraphs[0]
        r = p1.add_run()
        r.text = f"{c_t}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(10.5)
        r.font.bold = True
        r.font.color.rgb = RGBColor(252, 165, 165)
        r2 = p1.add_run()
        r2.text = c_d
        r2.font.name = FONT_BODY
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = TEXT_LIGHT

        # Arrow
        ab = slide4.shapes.add_textbox(Inches(4.2), y + Inches(0.25), Inches(0.2), Inches(0.4))
        p_a = ab.text_frame.paragraphs[0]
        ra = p_a.add_run()
        ra.text = "➔"
        ra.font.size = Pt(14)
        ra.font.color.rgb = ACCENT_GREEN

        # Response Card
        c2 = add_card(slide4, Inches(4.4), y, Inches(4.2), rh, BG_DARK_CARD, BG_CARD_BORDER)
        t2 = slide4.shapes.add_textbox(Inches(4.5), y + Inches(0.06), Inches(4.0), rh - Inches(0.12))
        tf2 = t2.text_frame
        tf2.word_wrap = True
        tf2.margin_top = tf2.margin_bottom = tf2.margin_left = tf2.margin_right = 0
        p2 = tf2.paragraphs[0]
        r = p2.add_run()
        r.text = f"{r_t}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(10.5)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        r2 = p2.add_run()
        r2.text = r_d
        r2.font.name = FONT_BODY
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = TEXT_LIGHT

        # Arrow 2
        ab2 = slide4.shapes.add_textbox(Inches(8.6), y + Inches(0.25), Inches(0.2), Inches(0.4))
        p_a2 = ab2.text_frame.paragraphs[0]
        ra2 = p_a2.add_run()
        ra2.text = "➔"
        ra2.font.size = Pt(14)
        ra2.font.color.rgb = ACCENT_GREEN

        # Benefit Card
        c3 = add_card(slide4, Inches(8.8), y, Inches(3.7), rh, BG_DARK_CARD, ACCENT_GREEN)
        t3 = slide4.shapes.add_textbox(Inches(8.9), y + Inches(0.06), Inches(3.5), rh - Inches(0.12))
        tf3 = t3.text_frame
        tf3.word_wrap = True
        tf3.margin_top = tf3.margin_bottom = tf3.margin_left = tf3.margin_right = 0
        p3 = tf3.paragraphs[0]
        r = p3.add_run()
        r.text = f"{b_t}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(10.5)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        r2 = p3.add_run()
        r2.text = b_d
        r2.font.name = FONT_BODY
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = TEXT_LIGHT

    # Bottom Banner
    bb = add_card(slide4, Inches(0.8), Inches(6.7), Inches(11.7), Inches(0.55), BG_DARK_CARD, BG_CARD_BORDER)
    bb_box = slide4.shapes.add_textbox(Inches(1.0), Inches(6.75), Inches(11.3), Inches(0.45))
    bb_tf = bb_box.text_frame
    bb_tf.word_wrap = True
    p_b = bb_tf.paragraphs[0]
    r_u = p_b.add_run()
    r_u.text = "👥 Target Users: "
    r_u.font.name = FONT_HEADING
    r_u.font.size = Pt(11)
    r_u.font.bold = True
    r_u.font.color.rgb = ACCENT_GREEN
    r_ut = p_b.add_run()
    r_ut.text = "Smallholder Cultivators  |  Farmer Producer Organizations (FPOs)  |  KVK Extension Agronomists  |  Agri-Retailers\n"
    r_ut.font.name = FONT_BODY
    r_ut.font.size = Pt(10.5)
    r_ut.font.color.rgb = TEXT_WHITE

    # =========================================================================
    # SLIDE 5: PRODUCT REQUIREMENTS & USER JOURNEY
    # =========================================================================
    slide5 = prs.slides.add_slide(blank_layout)
    apply_background(slide5)
    add_header(
        slide5, "05", "Product Requirements &", "User Journey",
        "Functional engineering specifications and the end-to-end user workflow from field scan to recovery."
    )

    # Left Column: Requirements & User Stories
    # Card 1: Functional Requirements
    c_req = add_card(slide5, Inches(0.8), Inches(2.0), Inches(4.3), Inches(2.0), BG_DARK_CARD, BG_CARD_BORDER)
    tb_req = slide5.shapes.add_textbox(Inches(0.95), Inches(2.08), Inches(4.0), Inches(1.85))
    tf_req = tb_req.text_frame
    tf_req.word_wrap = True
    p = tf_req.paragraphs[0]
    r = p.add_run()
    r.text = "⚙️ Core Product Requirements\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    reqs = [
        "Leaf image classification across 4 tomato classes",
        "Color-space Excess Green (ExG) severity % calculation",
        "ICAR-verified chemical & organic treatment lookup",
        "Bilingual Hindi/English chatbot & voice assistant",
        "5-stage expert escalation queue for low-confidence scans"
    ]
    for rq in reqs:
        p = tf_req.add_paragraph()
        r = p.add_run()
        r.text = f" ✔ {rq}"
        r.font.name = FONT_BODY
        r.font.size = Pt(9)
        r.font.color.rgb = TEXT_LIGHT

    # Card 2: Key User Story
    c_story = add_card(slide5, Inches(0.8), Inches(4.15), Inches(4.3), Inches(1.35), BG_DARK_CARD, BG_CARD_BORDER)
    tb_story = slide5.shapes.add_textbox(Inches(0.95), Inches(4.22), Inches(4.0), Inches(1.2))
    tf_story = tb_story.text_frame
    tf_story.word_wrap = True
    p = tf_story.paragraphs[0]
    r = p.add_run()
    r.text = "💬 Key User Story\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = ACCENT_GREEN
    p2 = tf_story.add_paragraph()
    r2 = p2.add_run()
    r2.text = (
        '“As a smallholder tomato farmer, I want to take a photo of my diseased leaves '
        'and immediately receive verified, affordable treatment instructions in Hindi '
        'so I can save my crop before the blight spreads.”'
    )
    r2.font.name = FONT_BODY
    r2.font.size = Pt(9)
    r2.font.italic = True
    r2.font.color.rgb = TEXT_LIGHT

    # Card 3: Non-Functional Requirements
    c_nfr = add_card(slide5, Inches(0.8), Inches(5.62), Inches(4.3), Inches(1.35), BG_DARK_CARD, BG_CARD_BORDER)
    tb_nfr = slide5.shapes.add_textbox(Inches(0.95), Inches(5.68), Inches(4.0), Inches(1.2))
    tf_nfr = tb_nfr.text_frame
    tf_nfr.word_wrap = True
    p = tf_nfr.paragraphs[0]
    r = p.add_run()
    r.text = "</> Non-Functional Requirements\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT
    p2 = tf_nfr.add_paragraph()
    nfrs = [
        "⚡ Sub-second AI inference (<450ms)",
        "🔒 Role-Based Access (Farmer, Expert, Admin)",
        "📈 Cloud Scalability (MongoDB Atlas replica)",
        "📱 Mobile-First Nature Green Responsive UI"
    ]
    for nf in nfrs:
        p = tf_nfr.add_paragraph()
        r = p.add_run()
        r.text = f"• {nf}"
        r.font.name = FONT_BODY
        r.font.size = Pt(8.8)
        r.font.color.rgb = TEXT_LIGHT

    # Right Column: 5-Step User Journey Cards
    rj_card = add_card(slide5, Inches(5.3), Inches(2.0), Inches(7.2), Inches(3.6), BG_DARK_CARD, ACCENT_GREEN)
    tb_j = slide5.shapes.add_textbox(Inches(5.5), Inches(2.1), Inches(6.8), Inches(0.4))
    tf_j = tb_j.text_frame
    p_jh = tf_j.paragraphs[0]
    r_jh = p_jh.add_run()
    r_jh.text = "🧑‍🌾 User Journey — From Field Scan to Crop Recovery"
    r_jh.font.name = FONT_HEADING
    r_jh.font.size = Pt(13)
    r_jh.font.bold = True
    r_jh.font.color.rgb = ACCENT_MINT

    steps = [
        ("1", "Register & Plot Setup", "Create farmer profile, select district (Nashik), register tomato plot variety and sowing date."),
        ("2", "Capture Leaf Image", "Upload diseased leaf photograph via drag-and-drop or direct mobile camera shutter."),
        ("3", "AI Neural Analysis", "MobileNetV2 classifies disease class (Early Blight: 94.05%) and calculates ExG lesion severity %."),
        ("4", "Treatment & Guidance", "View ICAR-verified organic (Trichoderma) & chemical (Mancozeb) remedies, dosage, and spray days."),
        ("5", "Recovery Tracking", "Log weekly progress photos, calculate recovery delta %, or auto-escalate low-confidence cases.")
    ]
    step_w = Inches(1.26)
    step_gap = Inches(0.12)
    sx_start = Inches(5.5)
    for i, (num, title, desc) in enumerate(steps):
        sx = sx_start + i * (step_w + step_gap)
        sc = add_card(slide5, sx, Inches(2.55), step_w, Inches(2.85), BG_DARK_CARD, BG_CARD_BORDER)
        stb = slide5.shapes.add_textbox(sx + Inches(0.06), Inches(2.6), step_w - Inches(0.12), Inches(2.75))
        stf = stb.text_frame
        stf.word_wrap = True
        stf.margin_top = stf.margin_bottom = stf.margin_left = stf.margin_right = 0
        p = stf.paragraphs[0]
        p.alignment = PP_ALIGN.CENTER
        r_n = p.add_run()
        r_n.text = f"[{num}]\n"
        r_n.font.name = FONT_HEADING
        r_n.font.size = Pt(14)
        r_n.font.bold = True
        r_n.font.color.rgb = ACCENT_GREEN

        p_t = stf.add_paragraph()
        p_t.alignment = PP_ALIGN.CENTER
        r_t = p_t.add_run()
        r_t.text = f"{title}\n\n"
        r_t.font.name = FONT_HEADING
        r_t.font.size = Pt(9.5)
        r_t.font.bold = True
        r_t.font.color.rgb = TEXT_WHITE

        p_d = stf.add_paragraph()
        r_d = p_d.add_run()
        r_d.text = desc
        r_d.font.name = FONT_BODY
        r_d.font.size = Pt(8)
        r_d.font.color.rgb = TEXT_LIGHT

    # Bottom Right Acceptance Criteria
    c_acc = add_card(slide5, Inches(5.3), Inches(5.75), Inches(7.2), Inches(1.22), BG_DARK_CARD, BG_CARD_BORDER)
    tb_acc = slide5.shapes.add_textbox(Inches(5.5), Inches(5.82), Inches(6.8), Inches(1.05))
    tf_acc = tb_acc.text_frame
    tf_acc.word_wrap = True
    p = tf_acc.paragraphs[0]
    r = p.add_run()
    r.text = "🎯 Verified Acceptance Criteria (MSE-2)\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = ACCENT_GREEN

    accs = [
        "Accurate prediction on genuine leaf inputs (>90% confidence on clean photos).",
        "Graceful validation on invalid images & unsupported formats (.txt/.pdf rejection with HTTP 400).",
        "Direct persistence to MongoDB Atlas and automated ICAR treatment retrieval."
    ]
    for ac in accs:
        p = tf_acc.add_paragraph()
        r = p.add_run()
        r.text = f" • {ac}"
        r.font.name = FONT_BODY
        r.font.size = Pt(8.5)
        r.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 6: SOLUTION ARCHITECTURE
    # =========================================================================
    slide6 = prs.slides.add_slide(blank_layout)
    apply_background(slide6)
    add_header(
        slide6, "06", "Solution", "Architecture",
        "End-to-end system design: decoupled presentation, API gateway, AI microservice, and cloud database."
    )

    # Main Architecture Diagram Card
    main_arch = add_card(slide6, Inches(0.8), Inches(2.0), Inches(11.7), Inches(3.4), BG_DARK_CARD, ACCENT_GREEN)

    # 4 Flow Columns
    cols = [
        ("👥 Users", ["Smallholder Farmers", "Agronomist Experts", "System Admins"], Inches(1.1), Inches(2.2), Inches(2.0)),
        ("🖥️ Presentation Layer", ["Mobile-First Web UI", "HTML5 / CSS3 / Vanilla JS", "Web Speech API (STT/TTS)"], Inches(3.4), Inches(2.2), Inches(2.5)),
        ("⚙️ Node.js Gateway", ["Express Server (:5000)", "JWT Auth & RBAC Guards", "Multer Upload Middleware", "Triage & History Router"], Inches(6.2), Inches(2.2), Inches(2.5)),
        ("🧠 AI Microservice", ["FastAPI Engine (:5001)", "MobileNetV2 (10.8 MB)", "OpenCV ExG Severity", "Softmax Probabilities"], Inches(9.0), Inches(2.2), Inches(3.2))
    ]
    for title, items, x, y, w in cols:
        card = add_card(slide6, x, y, w, Inches(1.7), BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide6.shapes.add_textbox(x + Inches(0.1), y + Inches(0.08), w - Inches(0.2), Inches(1.55))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = title + "\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT

        for it in items:
            pi = tf.add_paragraph()
            ri = pi.add_run()
            ri.text = f"• {it}"
            ri.font.name = FONT_BODY
            ri.font.size = Pt(8.5)
            ri.font.color.rgb = TEXT_LIGHT

    # Connecting Flow Arrows
    arrow_pos = [Inches(3.15), Inches(5.95), Inches(8.75)]
    for ax in arrow_pos:
        ab = slide6.shapes.add_textbox(ax, Inches(2.8), Inches(0.25), Inches(0.4))
        p = ab.text_frame.paragraphs[0]
        r = p.add_run()
        r.text = "➔"
        r.font.size = Pt(16)
        r.font.color.rgb = ACCENT_GREEN

    # Data & External Layer Cards (Bottom of Flow)
    db_c = add_card(slide6, Inches(3.4), Inches(4.05), Inches(4.0), Inches(1.2), BG_DARK_CARD, BG_CARD_BORDER)
    db_tb = slide6.shapes.add_textbox(Inches(3.5), Inches(4.1), Inches(3.8), Inches(1.1))
    db_tf = db_tb.text_frame
    db_tf.word_wrap = True
    p = db_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🍃 MongoDB Atlas Cloud Database (annadataai)\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT
    p2 = db_tf.add_paragraph()
    r2 = p2.add_run()
    r2.text = "9 Collections: users, croprecords, diseasediagnoses, treatmentrecords, expertreviews, recoverymonitorings, weatheralerts, chatmessages, notifications."
    r2.font.name = FONT_BODY
    r2.font.size = Pt(8)
    r2.font.color.rgb = TEXT_LIGHT

    ext_c = add_card(slide6, Inches(7.7), Inches(4.05), Inches(4.5), Inches(1.2), BG_DARK_CARD, BG_CARD_BORDER)
    ext_tb = slide6.shapes.add_textbox(Inches(7.8), Inches(4.1), Inches(4.3), Inches(1.1))
    ext_tf = ext_tb.text_frame
    ext_tf.word_wrap = True
    p = ext_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🌐 External Services & Scientific Knowledge Base\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT
    p2 = ext_tf.add_paragraph()
    r2 = p2.add_run()
    r2.text = "• Open-Meteo Weather API: Real-time telemetry & fungal risk calculation\n• Web Speech API: Browser-native Hindi/English speech synthesis & recognition\n• ICAR Scientific Repository: Validated organic & chemical treatment rules."
    r2.font.name = FONT_BODY
    r2.font.size = Pt(8)
    r2.font.color.rgb = TEXT_LIGHT

    # Bottom 5 Key Components Summary Pills
    comp_pills = [
        ("📱 User Interface", "Accessible, nature-green, zero-framework vanilla JS"),
        ("⚡ Backend Logic", "RESTful Node.js Express server with JWT authentication"),
        ("🧠 AI Microservice", "FastAPI Python serving MobileNetV2 & OpenCV ExG"),
        ("🍃 Cloud Storage", "MongoDB Atlas high-availability replica set with indexes"),
        ("🌦️ Environmental APIs", "Open-Meteo weather intelligence for proactive risk alerts")
    ]
    cw = Inches(2.26)
    cgap = Inches(0.1)
    for i, (ct, cd) in enumerate(comp_pills):
        cx = Inches(0.8) + i * (cw + cgap)
        c = add_card(slide6, cx, Inches(5.6), cw, Inches(1.4), BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide6.shapes.add_textbox(cx + Inches(0.08), Inches(5.68), cw - Inches(0.16), Inches(1.25))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"{ct}\n\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(10)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        p2 = tf.add_paragraph()
        r2 = p2.add_run()
        r2.text = cd
        r2.font.name = FONT_BODY
        r2.font.size = Pt(8.5)
        r2.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 7: TECHNICAL ARCHITECTURE
    # =========================================================================
    slide7 = prs.slides.add_slide(blank_layout)
    apply_background(slide7)
    add_header(
        slide7, "07", "Technical", "Architecture",
        "Layered software architecture engineered for fault tolerance, extensibility, and minimal rural latency."
    )

    # 3 Layers (Left Side: 6.8 Inches)
    layers = [
        ("Presentation Layer", "Web & Mobile Interface (HTML5, CSS3, Vanilla JS)", [
            "Pure Vanilla JavaScript & Fetch API — zero framework overhead for 2G/3G connections.",
            "Accessible Nature Green Theme (#1b5e20, #2e7d32) with large touch targets for farmers.",
            "Integrated Web Speech API for voice questions and Hindi/English speech readout."
        ]),
        ("Application Layer", "Node.js Express Gateway (:5000) & FastAPI AI Microservice (:5001)", [
            "Node.js Express: JWT auth, RBAC authorization, Multer file upload validation, triage router.",
            "Decoupled Python FastAPI: Serves MobileNetV2 checkpoint and OpenCV color-space severity pipeline.",
            "Inter-service HTTP bridge: Sub-second JSON payload exchange with graceful HTTP 503 fallback."
        ]),
        ("Data Layer", "MongoDB Atlas Database & External Scientific Data", [
            "MongoDB Atlas (annadataai): Document schemas with B-tree unique indexes on email and diseaseName.",
            "ICAR Knowledge Base: Verified organic, chemical, and cultural treatments pre-seeded.",
            "Open-Meteo REST API: Live temperature, humidity, rainfall, and fungal risk calculation."
        ])
    ]
    ly = Inches(2.0)
    lh = Inches(1.5)
    lgap = Inches(0.15)
    for i, (lname, lsub, lpts) in enumerate(layers):
        y = ly + i * (lh + lgap)
        c = add_card(slide7, Inches(0.8), y, Inches(7.0), lh, BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide7.shapes.add_textbox(Inches(0.95), y + Inches(0.08), Inches(6.7), lh - Inches(0.16))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"Layer {i+1}: {lname} "
        r.font.name = FONT_HEADING
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        r2 = p.add_run()
        r2.text = f"— {lsub}"
        r2.font.name = FONT_BODY
        r2.font.size = Pt(9)
        r2.font.color.rgb = TEXT_MUTED

        for pt in lpts:
            pi = tf.add_paragraph()
            pi.space_before = Pt(1)
            ri = pi.add_run()
            ri.text = f"• {pt}"
            ri.font.name = FONT_BODY
            ri.font.size = Pt(8.5)
            ri.font.color.rgb = TEXT_LIGHT

    # Right Side: Architecture Highlights Card (4.4 Inches)
    ah_c = add_card(slide7, Inches(8.1), Inches(2.0), Inches(4.4), Inches(4.8), BG_DARK_CARD, ACCENT_GREEN)
    ah_tb = slide7.shapes.add_textbox(Inches(8.25), Inches(2.15), Inches(4.1), Inches(4.5))
    ah_tf = ah_tb.text_frame
    ah_tf.word_wrap = True
    p = ah_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🛡️ Architecture Highlights\n\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(14)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    highlights = [
        ("Robustness", "Centralized Express error handling, Multer image format validation, and graceful 503 fallback if Python microservice is restarting."),
        ("Modifiability", "Decoupled AI engine allows swapping model architectures (e.g. MobileNetV2 -> EfficientNet) without altering backend APIs."),
        ("Scalability", "Stateless REST endpoints and cloud MongoDB Atlas replica clusters ensure horizontal autoscaling under peak monsoon usage."),
        ("Buildability", "Standard JavaScript and Python runtimes ensure zero expensive vendor lock-in, reproducible environments, and rapid developer onboarding.")
    ]
    for htitle, hdesc in highlights:
        p = ah_tf.add_paragraph()
        p.space_before = Pt(5)
        rh = p.add_run()
        rh.text = f"✔ {htitle}\n"
        rh.font.name = FONT_HEADING
        rh.font.size = Pt(10.5)
        rh.font.bold = True
        rh.font.color.rgb = TEXT_WHITE
        rd = p.add_run()
        rd.text = hdesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(8.8)
        rd.font.color.rgb = TEXT_SAGE

    # Bottom Tech Stack Badges
    tb_c = add_card(slide7, Inches(0.8), Inches(6.8), Inches(7.0), Inches(0.48), BG_DARK_CARD, BG_CARD_BORDER)
    tb_box = slide7.shapes.add_textbox(Inches(0.9), Inches(6.84), Inches(6.8), Inches(0.4))
    tbf = tb_box.text_frame
    tbf.word_wrap = True
    p = tbf.paragraphs[0]
    r = p.add_run()
    r.text = "Tech Stack:  "
    r.font.name = FONT_HEADING
    r.font.size = Pt(10)
    r.font.bold = True
    r.font.color.rgb = ACCENT_GREEN
    r2 = p.add_run()
    r2.text = "HTML5 / CSS3 / Vanilla JS  |  Node.js Express  |  Python FastAPI  |  TensorFlow/Keras  |  MongoDB Atlas"
    r2.font.name = FONT_BODY
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 8: OPEN-SOURCE FRAMEWORKS & TECH STACK
    # =========================================================================
    slide8 = prs.slides.add_slide(blank_layout)
    apply_background(slide8)
    add_header(
        slide8, "08", "Open-Source", "Frameworks",
        "Industry-proven, open and extensible technologies powering the AnnadataAI ecosystem."
    )

    # 5 Tech Columns
    techs = [
        ("🖥️ Frontend", "HTML5 & Vanilla JS", "Pure Vanilla JS", [
            "Zero heavy frameworks (No React/Angular overhead).",
            "Loads rapidly over low-bandwidth rural cellular networks.",
            "Mobile-first responsive design with accessible font scaling."
        ]),
        ("⚙️ Backend", "Node.js & Express", "RESTful Gateway", [
            "Non-blocking, event-driven async I/O architecture.",
            "JWT token authentication with farmer/expert RBAC.",
            "Multer multipart upload handler with MIME validation."
        ]),
        ("🧠 AI / ML", "TensorFlow & Keras", "MobileNetV2 Checkpoint", [
            "Depthwise separable convolutions for fast CPU inference.",
            "Trained on 4 canonical tomato health states (94.05% acc).",
            "OpenCV color-space ExG segmentation for lesion severity %."
        ]),
        ("🍃 Cloud Data", "MongoDB Atlas", "Mongoose ODM", [
            "Cloud-hosted MongoDB Atlas replica set (annadataai).",
            "Pre-seeded with authoritative ICAR scientific treatments.",
            "Unique B-tree indexes on email and diseaseName fields."
        ]),
        ("🚀 Microservices", "FastAPI & Uvicorn", "Python Serving", [
            "Asynchronous ASGI Python server running on port 5001.",
            "Automated OpenAPI schema generation & input validation.",
            "Sub-second execution: image processing + model prediction."
        ])
    ]
    tw = Inches(2.26)
    tgap = Inches(0.1)
    for i, (cat, name, sub, bullets) in enumerate(techs):
        tx = Inches(0.8) + i * (tw + tgap)
        c = add_card(slide8, tx, Inches(2.0), tw, Inches(3.6), BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide8.shapes.add_textbox(tx + Inches(0.08), Inches(2.1), tw - Inches(0.16), Inches(3.4))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"{cat}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT

        p2 = tf.add_paragraph()
        r2 = p2.add_run()
        r2.text = f"{name}\n"
        r2.font.name = FONT_HEADING
        r2.font.size = Pt(10)
        r2.font.bold = True
        r2.font.color.rgb = TEXT_WHITE
        r_sub = p2.add_run()
        r_sub.text = f"({sub})\n"
        r_sub.font.name = FONT_BODY
        r_sub.font.size = Pt(8.5)
        r_sub.font.color.rgb = TEXT_MUTED

        for b in bullets:
            pb = tf.add_paragraph()
            pb.space_before = Pt(3)
            rb = pb.add_run()
            rb.text = f"• {b}"
            rb.font.name = FONT_BODY
            rb.font.size = Pt(8)
            rb.font.color.rgb = TEXT_LIGHT

    # "Why Open Source?" Bottom Banner
    why_c = add_card(slide8, Inches(0.8), Inches(5.8), Inches(11.7), Inches(1.3), BG_DARK_CARD, ACCENT_GREEN)
    why_tb = slide8.shapes.add_textbox(Inches(1.0), Inches(5.88), Inches(11.3), Inches(1.15))
    why_tf = why_tb.text_frame
    why_tf.word_wrap = True
    p = why_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🌟 Why an Open-Source Tech Stack for AnnadataAI?\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    reasons = [
        ("💰 Cost-Effective", "Zero recurring licensing fees for resource-constrained Indian agricultural institutions."),
        ("👥 Community Support", "Massive global developer ecosystem ensures continuous updates and battle-tested security patches."),
        ("🧩 Flexible & Extensible", "Effortlessly integrate additional crop models, regional speech APIs, and IoT sensors."),
        ("🛡️ Production-Proven", "Node.js, TensorFlow, FastAPI, and MongoDB power mission-critical high-scale enterprise systems.")
    ]
    rw = Inches(2.65)
    for i, (rtitle, rdesc) in enumerate(reasons):
        rx = Inches(1.0) + i * Inches(2.8)
        rtb = slide8.shapes.add_textbox(rx, Inches(6.2), Inches(2.7), Inches(0.8))
        rtf = rtb.text_frame
        rtf.word_wrap = True
        rtf.margin_top = rtf.margin_bottom = rtf.margin_left = rtf.margin_right = 0
        p = rtf.paragraphs[0]
        r = p.add_run()
        r.text = f"{rtitle}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(9.5)
        r.font.bold = True
        r.font.color.rgb = TEXT_WHITE
        r2 = p.add_run()
        r2.text = rdesc
        r2.font.name = FONT_BODY
        r2.font.size = Pt(8)
        r2.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 9: THIRD-PARTY & ECOSYSTEM API INTEGRATION
    # =========================================================================
    slide9 = prs.slides.add_slide(blank_layout)
    apply_background(slide9)
    add_header(
        slide9, "09", "Third-Party & Ecosystem", "API Integration",
        "Extending AnnadataAI with localized microclimate weather risk and vernacular speech intelligence."
    )

    # Left Side: Integrated Services Cards
    apis = [
        ("🌦️ Open-Meteo Weather API", "Real-Time Agro-Meteorology", [
            "Fetches live hourly temperature, relative humidity, precipitation, and windspeed for Indian agricultural districts (e.g. Nashik, Pune).",
            "Powers AnnadataAI automated Fungal Disease Risk Index (Temperature 20-30°C + Humidity >75% triggers proactive Early/Late Blight alerts).",
            "Zero API key restrictions; GDPR/privacy compliant open agricultural meteorology."
        ]),
        ("🎙️ Web Speech API (STT & TTS)", "Zero-Cost Vernacular Voice", [
            "Browser-native SpeechRecognition for voice query input in Hindi (hi-IN) and English (en-IN).",
            "SpeechSynthesis for audible playback of diagnosis reports and chemical dosage instructions.",
            "Enables illiterate farmers to speak their crop problems and hear expert solutions without typing."
        ]),
        ("📚 ICAR & CIBRC Knowledge Base", "Authoritative Agronomic Protocols", [
            "Pre-seeded database of clinical treatments verified by the Indian Council of Agricultural Research (ICAR).",
            "Provides safe chemical recommendations (Mancozeb, Chlorothalonil) with mandatory withdrawal intervals.",
            "Promotes certified organic remedies (Trichoderma harzianum, Neem oil, Panchagavya) for sustainable farming."
        ])
    ]
    ay = Inches(2.0)
    ah = Inches(1.4)
    agap = Inches(0.15)
    for i, (atitle, asub, abullets) in enumerate(apis):
        y = ay + i * (ah + agap)
        c = add_card(slide9, Inches(0.8), y, Inches(6.8), ah, BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide9.shapes.add_textbox(Inches(0.95), y + Inches(0.08), Inches(6.5), ah - Inches(0.16))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"{atitle} "
        r.font.name = FONT_HEADING
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        r2 = p.add_run()
        r2.text = f"({asub})"
        r2.font.name = FONT_BODY
        r2.font.size = Pt(9)
        r2.font.color.rgb = TEXT_MUTED

        for b in abullets:
            pb = tf.add_paragraph()
            pb.space_before = Pt(1)
            rb = pb.add_run()
            rb.text = f"• {b}"
            rb.font.name = FONT_BODY
            rb.font.size = Pt(8.5)
            rb.font.color.rgb = TEXT_LIGHT

    # Right Side: Integration Outcomes Card
    out_c = add_card(slide9, Inches(7.9), Inches(2.0), Inches(4.6), Inches(4.5), BG_DARK_CARD, ACCENT_GREEN)
    out_tb = slide9.shapes.add_textbox(Inches(8.05), Inches(2.15), Inches(4.3), Inches(4.2))
    out_tf = out_tb.text_frame
    out_tf.word_wrap = True
    p = out_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🎯 Integration Outcomes & Value\n\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    outcomes = [
        ("⚡ Preemptive Warning", "Farmers are alerted to high fungal risk 24-48 hours before visible leaf lesions appear, enabling prophylactic organic sprays."),
        ("🔬 Contextual Diagnosis", "AI leaf scan results are correlated with local weather (e.g. Early Blight detected during 82% humidity triggers urgent spray advice)."),
        ("🗣️ Zero Literacy Barrier", "Vernacular voice interface allows rural farmers to interact seamlessly without needing to read complex English text."),
        ("🛡️ Safe Agrochemical Use", "CIBRC dosages prevent toxic overdose and protect consumer food safety and export quality.")
    ]
    for otitle, odesc in outcomes:
        p = out_tf.add_paragraph()
        p.space_before = Pt(6)
        ro = p.add_run()
        ro.text = f"✔ {otitle}\n"
        ro.font.name = FONT_HEADING
        ro.font.size = Pt(10.5)
        ro.font.bold = True
        ro.font.color.rgb = TEXT_WHITE
        rd = p.add_run()
        rd.text = odesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(8.8)
        rd.font.color.rgb = TEXT_SAGE

    # Bottom Integration Flow Pill
    flow_c = add_card(slide9, Inches(0.8), Inches(6.6), Inches(11.7), Inches(0.6), BG_DARK_CARD, BG_CARD_BORDER)
    flow_tb = slide9.shapes.add_textbox(Inches(0.9), Inches(6.65), Inches(11.5), Inches(0.5))
    flow_tf = flow_tb.text_frame
    flow_tf.word_wrap = True
    p = flow_tf.paragraphs[0]
    r = p.add_run()
    r.text = "Key Integration Flow: "
    r.font.name = FONT_HEADING
    r.font.size = Pt(10.5)
    r.font.bold = True
    r.font.color.rgb = ACCENT_GREEN
    r2 = p.add_run()
    r2.text = "Farmer Location ➔ Open-Meteo Weather API ➔ Fungal Risk Index ➔ MobileNetV2 Leaf Scan ➔ ICAR Treatment Guidance"
    r2.font.name = FONT_BODY
    r2.font.size = Pt(9.5)
    r2.font.color.rgb = TEXT_LIGHT

    # =========================================================================
    # SLIDE 10: WORKING PROTOTYPE DEMONSTRATION
    # =========================================================================
    slide10 = prs.slides.add_slide(blank_layout)
    apply_background(slide10)
    add_header(
        slide10, "10", "Working Prototype", "Demonstration",
        "A functional agricultural web application verified with 100% passing end-to-end integration tests."
    )

    # 4 Feature Screens / Mockup Cards
    screens = [
        ("1", "Farmer Dashboard & Weather", "dashboard.html", [
            "Total crop records & active plot cards",
            "Real-time district weather & fungal risk",
            "Pending expert review alerts & notifications",
            "Quick navigation to leaf diagnosis camera"
        ]),
        ("2", "Crop Leaf Upload & Camera", "upload.html", [
            "Drag & drop dropzone or camera snapshot",
            "Plot selector (linking diagnosis to field)",
            "Client-side validation (JPEG/PNG, <=5MB)",
            "Live progress bar during neural inference"
        ]),
        ("3", "AI Diagnosis & ICAR Report", "diagnosis.html", [
            "MobileNetV2: Tomato Early Blight (94.05%)",
            "ExG Severity Assessment: 25.26% (High)",
            "Color-space necrotized lesion overlay PNG",
            "Verified ICAR chemical & organic remedies"
        ]),
        ("4", "Voice Chatbot Assistant", "chatbot.html", [
            "Hindi & English agricultural Q&A",
            "Context-aware recommendations",
            "SpeechRecognition (Voice Input)",
            "SpeechSynthesis (Voice Readout)"
        ])
    ]
    sw = Inches(2.8)
    sgap = Inches(0.14)
    for i, (num, stitle, sfile, sbullets) in enumerate(screens):
        sx = Inches(0.8) + i * (sw + sgap)
        c = add_card(slide10, sx, Inches(2.0), sw, Inches(3.6), BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide10.shapes.add_textbox(sx + Inches(0.1), Inches(2.1), sw - Inches(0.2), Inches(3.4))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"[{num}]  {stitle}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(11)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        p_f = tf.add_paragraph()
        rf = p_f.add_run()
        rf.text = f"Page: {sfile}\n"
        rf.font.name = FONT_BODY
        rf.font.size = Pt(8.5)
        rf.font.color.rgb = TEXT_MUTED

        for b in sbullets:
            pb = tf.add_paragraph()
            pb.space_before = Pt(3)
            rb = pb.add_run()
            rb.text = f"• {b}"
            rb.font.name = FONT_BODY
            rb.font.size = Pt(8.2)
            rb.font.color.rgb = TEXT_LIGHT

    # Bottom Prototype Highlights & Test Verification
    proto_c = add_card(slide10, Inches(0.8), Inches(5.8), Inches(11.7), Inches(1.3), BG_DARK_CARD, ACCENT_GREEN)
    proto_tb = slide10.shapes.add_textbox(Inches(1.0), Inches(5.88), Inches(11.3), Inches(1.15))
    proto_tf = proto_tb.text_frame
    proto_tf.word_wrap = True
    p = proto_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🎯 End-to-End Integration Verification Highlights (MSE-2)\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(12)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    proto_metrics = [
        ("✔ 100% Automated Test Pass", "20 out of 20 end-to-end integration tests passed without mocks."),
        ("⚡ Sub-Second AI Latency", "MobileNetV2 neural classification completed in <450ms on CPU."),
        ("🍃 Live Atlas Database", "All test diagnoses, plots, and reviews verified on MongoDB Atlas replica."),
        ("🛡️ Negative & Security Guards", "Unsupported formats (.txt) rejected (400); cross-farmer access blocked (403).")
    ]
    for mtitle, mdesc in proto_metrics:
        p = proto_tf.add_paragraph()
        p.space_before = Pt(2)
        rm = p.add_run()
        rm.text = f"• {mtitle}: "
        rm.font.name = FONT_HEADING
        rm.font.size = Pt(9.5)
        rm.font.bold = True
        rm.font.color.rgb = TEXT_WHITE
        rd = p.add_run()
        rd.text = mdesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(9)
        rd.font.color.rgb = TEXT_SAGE

    # =========================================================================
    # SLIDE 11: LIMITATIONS & ESE ROADMAP
    # =========================================================================
    slide11 = prs.slides.add_slide(blank_layout)
    apply_background(slide11)
    add_header(
        slide11, "11", "Limitations &", "ESE Roadmap",
        "Current project scope, key engineering constraints, and planned milestones for the End-Semester Examination."
    )

    # Left: Limitations Card (MSE-2)
    lim_c = add_card(slide11, Inches(0.8), Inches(2.0), Inches(5.5), Inches(4.4), BG_DARK_CARD, RGBColor(180, 50, 50))
    lim_tb = slide11.shapes.add_textbox(Inches(1.0), Inches(2.15), Inches(5.1), Inches(4.1))
    lim_tf = lim_tb.text_frame
    lim_tf.word_wrap = True
    p = lim_tf.paragraphs[0]
    r = p.add_run()
    r.text = "⚠️ Current Scope & Limitations (MSE-2)\n\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = RGBColor(252, 165, 165)

    limitations = [
        ("🍅 Single Crop Focus", "Currently trained and validated exclusively on Solanaceous Tomato crops (4 canonical disease classes)."),
        ("🍃 Foliar Symptoms Only", "Identifies visible leaf surface manifestations; subterranean root rots, vascular wilts, and viral vectors require laboratory testing."),
        ("📶 Cloud Network Dependency", "Inference requires active internet to transmit images to the Python FastAPI microservice on port 5001."),
        ("🌐 Initial Language Set", "Voice assistant currently supports Hindi and English; further Indian regional languages remain in development pipeline.")
    ]
    for ltitle, ldesc in limitations:
        p = lim_tf.add_paragraph()
        p.space_before = Pt(4)
        rl = p.add_run()
        rl.text = f"• {ltitle}: "
        rl.font.name = FONT_HEADING
        rl.font.size = Pt(10)
        rl.font.bold = True
        rl.font.color.rgb = TEXT_WHITE
        rd = p.add_run()
        rd.text = ldesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(9)
        rd.font.color.rgb = TEXT_LIGHT

    # Right: ESE Roadmap Card (Next Phase)
    road_c = add_card(slide11, Inches(6.6), Inches(2.0), Inches(5.9), Inches(4.4), BG_DARK_CARD, ACCENT_GREEN)
    road_tb = slide11.shapes.add_textbox(Inches(6.8), Inches(2.15), Inches(5.5), Inches(4.1))
    road_tf = road_tb.text_frame
    road_tf.word_wrap = True
    p = road_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🚀 ESE Roadmap (Next Phase Milestones)\n\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    roadmap = [
        ("🌾 Multi-Crop Expansion", "Extend MobileNetV2 transfer learning to Potato, Rice, Wheat, Cotton, and Chilli (covering 25+ major Indian crop diseases)."),
        ("📱 Edge TFLite / Offline Mobile App", "Quantize model into TensorFlow Lite (<3MB) for zero-latency, 100% offline edge diagnosis on low-cost Android phones."),
        ("🛰️ IoT Sensor Fusion", "Integrate LoRaWAN/ESP32 soil moisture, canopy humidity, and leaf-wetness sensors for microclimate outbreak prediction."),
        ("🗣️ Pan-Indian Vernacular AI", "Integrate Bhashini AI / Whisper for speech recognition across Marathi, Telugu, Tamil, and Bengali dialects.")
    ]
    for rtitle, rdesc in roadmap:
        p = road_tf.add_paragraph()
        p.space_before = Pt(4)
        rr = p.add_run()
        rr.text = f"✔ {rtitle}: "
        rr.font.name = FONT_HEADING
        rr.font.size = Pt(10)
        rr.font.bold = True
        rr.font.color.rgb = ACCENT_GREEN
        rd = p.add_run()
        rd.text = rdesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(9)
        rd.font.color.rgb = TEXT_LIGHT

    # Bottom Key Takeaway Card
    kt_c = add_card(slide11, Inches(0.8), Inches(6.55), Inches(11.7), Inches(0.65), BG_DARK_CARD, BG_CARD_BORDER)
    kt_tb = slide11.shapes.add_textbox(Inches(1.0), Inches(6.62), Inches(11.3), Inches(0.55))
    kt_tf = kt_tb.text_frame
    kt_tf.word_wrap = True
    p = kt_tf.paragraphs[0]
    r = p.add_run()
    r.text = "🎯 Key Engineering Takeaway: "
    r.font.name = FONT_HEADING
    r.font.size = Pt(11)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT
    r2 = p.add_run()
    r2.text = "A fully working, robust prototype in MSE-2 with a clear, achievable engineering roadmap to build a scalable, multi-crop, offline-ready agricultural AI companion in ESE."
    r2.font.name = FONT_BODY
    r2.font.size = Pt(10)
    r2.font.color.rgb = TEXT_WHITE

    # =========================================================================
    # SLIDE 12: CONCLUSION & KEY TAKEAWAYS
    # =========================================================================
    slide12 = prs.slides.add_slide(blank_layout)
    apply_background(slide12)
    add_header(
        slide12, "12", "Conclusion &", "Key Takeaways",
        "AnnadataAI democratizes precision agriculture and plant pathology for Indian smallholder farmers."
    )

    # 3 Value Pillars (Left Column: 5.5 Inches)
    pillars_c = [
        ("🎯 Accurate & Scientific", "94.05% MobileNetV2 neural classification with objective ExG lesion severity calculation, avoiding misleading diagnoses."),
        ("🛡️ Authoritative & Safe", "Curated ICAR, TNAU, and CIBRC treatment protocols protect farmers from harmful agrochemical exploitation and financial debt."),
        ("🌾 Farmer-First & Accessible", "Bilingual voice assistant and nature-green mobile interface bridge rural digital literacy gaps for every farmer.")
    ]
    py = Inches(2.0)
    ph = Inches(1.35)
    pgap = Inches(0.15)
    for i, (title, desc) in enumerate(pillars_c):
        y = py + i * (ph + pgap)
        c = add_card(slide12, Inches(0.8), y, Inches(5.5), ph, BG_DARK_CARD, BG_CARD_BORDER)
        tb = slide12.shapes.add_textbox(Inches(0.95), y + Inches(0.08), Inches(5.2), ph - Inches(0.16))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_top = tf.margin_bottom = tf.margin_left = tf.margin_right = 0
        p = tf.paragraphs[0]
        r = p.add_run()
        r.text = f"{title}\n"
        r.font.name = FONT_HEADING
        r.font.size = Pt(11.5)
        r.font.bold = True
        r.font.color.rgb = ACCENT_MINT
        p2 = tf.add_paragraph()
        p2.space_before = Pt(2)
        r2 = p2.add_run()
        r2.text = desc
        r2.font.name = FONT_BODY
        r2.font.size = Pt(9)
        r2.font.color.rgb = TEXT_LIGHT

    # Right Column: Key Takeaways Card (5.9 Inches)
    kt_c2 = add_card(slide12, Inches(6.6), Inches(2.0), Inches(5.9), Inches(4.35), BG_DARK_CARD, ACCENT_GREEN)
    kt_tb2 = slide12.shapes.add_textbox(Inches(6.8), Inches(2.15), Inches(5.5), Inches(4.05))
    kt_tf2 = kt_tb2.text_frame
    kt_tf2.word_wrap = True
    p = kt_tf2.paragraphs[0]
    r = p.add_run()
    r.text = "🎯 Summary of Project Achievements (MSE-2)\n\n"
    r.font.name = FONT_HEADING
    r.font.size = Pt(13)
    r.font.bold = True
    r.font.color.rgb = ACCENT_MINT

    achievements = [
        ("High-Impact Agricultural Problem", "Directly addresses devastating foliar crop blights causing 30-50% annual yield losses for Indian smallholder cultivators."),
        ("Real AI Model & ExG Severity", "Trained MobileNetV2 model (best_annadata_model.keras) achieves 94.05% test confidence and generates color-space severity maps."),
        ("100% Tested Full-Stack System", "Node.js Express backend and Python FastAPI microservice verified with 20 passing end-to-end integration tests."),
        ("Live Cloud Database Integration", "MongoDB Atlas cloud database connects 9 operational collections with indexes and verified ICAR agricultural treatments."),
        ("Clear Path to ESE Scaling", "Actionable engineering roadmap established for offline edge TFLite, multi-crop expansion, and vernacular Bhashini AI.")
    ]
    for atitle, adesc in achievements:
        p = kt_tf2.add_paragraph()
        p.space_before = Pt(3)
        ra = p.add_run()
        ra.text = f"✔ {atitle}: "
        ra.font.name = FONT_HEADING
        ra.font.size = Pt(9.5)
        ra.font.bold = True
        ra.font.color.rgb = TEXT_WHITE
        rd = p.add_run()
        rd.text = adesc
        rd.font.name = FONT_BODY
        rd.font.size = Pt(8.5)
        rd.font.color.rgb = TEXT_SAGE

    # Thank You & Q&A Bottom Banner
    ty_c = add_card(slide12, Inches(0.8), Inches(6.5), Inches(11.7), Inches(0.7), BG_DARK_CARD, ACCENT_GREEN)
    ty_tb = slide12.shapes.add_textbox(Inches(1.0), Inches(6.55), Inches(11.3), Inches(0.6))
    ty_tf = ty_tb.text_frame
    ty_tf.word_wrap = True
    p = ty_tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r1 = p.add_run()
    r1.text = "🌿 Thank You!  "
    r1.font.name = FONT_HEADING
    r1.font.size = Pt(16)
    r1.font.bold = True
    r1.font.color.rgb = ACCENT_MINT

    r2 = p.add_run()
    r2.text = "—  Questions, Feedback & Discussion Are Welcome"
    r2.font.name = FONT_BODY
    r2.font.size = Pt(13)
    r2.font.color.rgb = TEXT_WHITE

    # Save presentation
    prs.save(OUTPUT_FILE)
    print(f"[SUCCESS] PowerPoint Presentation created successfully at: {OUTPUT_FILE}")
    print(f"[INFO] Total Slides: {len(prs.slides)}")


if __name__ == "__main__":
    create_deck()
