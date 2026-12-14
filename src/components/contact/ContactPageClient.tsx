"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { contactBn, toBanglaDigits, localizeDetail } from "@/components/i18n/ContactPageText";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

type ContactRoute = "project" | "product" | "support" | "visit" | "review";
type PrepareKey = "residential" | "commercial" | "industrial" | "agriculture";

type LeadResponse = {
  success?: boolean;
  message?: string;
};

type RouteMeta = {
  title: string;
  intro: string;
  summary: string;
  next: string;
  link: string;
  linkLabel: string;
};

const routeMeta: Record<ContactRoute, RouteMeta> = {
  project: {
    title: "Plan a Solar System",
    intro:
      "Share the basic property and energy requirement. You can provide more technical details later.",
    summary: "Solar Project Consultation",
    next: "Complete the project details and send the request.",
    link: "/build-your-system",
    linkLabel: "Need more planning first? Build Your System →",
  },
  product: {
    title: "Product Inquiry",
    intro: "Tell Desh Solar which product category or model you are considering.",
    summary: "Product Inquiry",
    next: "Add the product/model if known, then send the inquiry.",
    link: "/products",
    linkLabel: "Browse Products first →",
  },
  support: {
    title: "Existing System / Support",
    intro:
      "Existing-customer issues should use the guided Customer Support Center.",
    summary: "Existing Customer Support",
    next:
      "Use Customer Support for warranty, installation, product, order or system assistance.",
    link: "/customer-support",
    linkLabel: "Open Customer Support →",
  },
  visit: {
    title: "Visit Desh Solar",
    intro: "Request a preferred Head Office consultation date and time window.",
    summary: "Head Office Consultation Request",
    next:
      "Choose a preferred visit window. This remains unconfirmed until Desh Solar responds.",
    link: "#showroom",
    linkLabel: "View Head Office Details →",
  },
  review: {
    title: "Review Desh Solar",
    intro: "Share your experience with Desh Solar directly through this website.",
    summary: "Customer Review",
    next: "Write your review and submit your feedback.",
    link: "",
    linkLabel: "",
  },
};

const prepareData: Record<PrepareKey, Array<[string, string]>> = {
  residential: [
    ["Monthly electricity bill", "Helps estimate the scale of daytime energy use."],
    ["Appliances / connected loads", "Fans, lights, AC, refrigerator, pump and electronics."],
    ["Backup target", "Which loads should remain on, and for how many hours?"],
    ["Usable roof area", "Approximate roof size, shading and available installation area."],
  ],
  commercial: [
    ["Daytime electricity profile", "Business hours and approximate monthly consumption."],
    ["Cooling + IT loads", "ACs, computers, servers, networking and office equipment."],
    ["Electrical phase", "Single-phase or three-phase supply if known."],
    ["Backup priorities", "Which business-critical loads need continuity?"],
  ],
  industrial: [
    ["Load / demand profile", "Production, machinery, HVAC, lighting and support loads."],
    ["Motor details", "Motor horsepower and startup behaviour matter."],
    ["Three-phase information", "Supply, distribution and major load groups."],
    ["Roof / site area", "Usable installation area and operating schedule."],
  ],
  agriculture: [
    ["Pump horsepower", "Motor/pump rating is the starting technical input."],
    ["Operating hours", "How many hours per day pumping is required."],
    ["Water requirement", "Daily/seasonal irrigation need if known."],
    ["Field conditions", "Array area, shading, cable route and equipment location."],
  ],
};


function cleanText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

const WHATSAPP_NUMBER = "8801754477488";

function whatsappField(label: string, value: string) {
  return `*${label}:* ${value}`;
}

type ContactWhatsAppData = {
  route: ContactRoute;
  reference: string;
  activeTitle: string;
  summary: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  notes: string;
  fileNames: string[];
  projectProperty: string;
  projectGoal: string;
  projectBill: string;
  projectBackup: string;
  projectPhase: string;
  projectConsultType: string;
  productCategory: string;
  productModel: string;
  productQty: string;
  productInquiryType: string;
  visitDate: string;
  visitTime: string;
  visitPurpose: string;
};

function buildContactWhatsAppMessage(data: ContactWhatsAppData) {
  const lines: Array<string | null> = [
    "*DESH SOLAR*",
    "*CONTACT / CONSULTATION REQUEST*",
    "--------------------------------",
    "",
    "*REQUEST SUMMARY*",
    whatsappField("Reference", data.reference),
    whatsappField("Route", data.activeTitle),
    whatsappField("Request Type", data.summary),
    "",
    "*CUSTOMER DETAILS*",
    whatsappField("Name", cleanText(data.name)),
    whatsappField("Phone", cleanText(data.phone)),
    cleanText(data.email) ? whatsappField("Email", cleanText(data.email)) : null,
    cleanText(data.location)
      ? whatsappField("District / City", cleanText(data.location))
      : null,
  ];

  if (data.route === "project") {
    lines.push(
      "",
      "*PROJECT DETAILS*",
      whatsappField("Property Type", data.projectProperty),
      whatsappField("Primary Goal", data.projectGoal),
      cleanText(data.projectBill)
        ? whatsappField("Monthly Electricity Bill", `BDT ${cleanText(data.projectBill)}`)
        : null,
      cleanText(data.projectBackup)
        ? whatsappField("Desired Backup", `${cleanText(data.projectBackup)} hours`)
        : null,
      whatsappField("Electrical Phase", data.projectPhase),
      whatsappField("Preferred Consultation", data.projectConsultType),
    );
  }

  if (data.route === "product") {
    lines.push(
      "",
      "*PRODUCT INQUIRY*",
      whatsappField("Category", data.productCategory),
      cleanText(data.productModel)
        ? whatsappField("Product / Model", cleanText(data.productModel))
        : null,
      whatsappField("Quantity", cleanText(data.productQty) || "1"),
      whatsappField("Inquiry Type", data.productInquiryType),
    );
  }

  if (data.route === "visit") {
    lines.push(
      "",
      "*HEAD OFFICE VISIT REQUEST*",
      cleanText(data.visitDate)
        ? whatsappField("Preferred Date", data.visitDate)
        : null,
      whatsappField("Preferred Time", data.visitTime),
      whatsappField("Visit Purpose", data.visitPurpose),
      "Note: This is a consultation request and remains unconfirmed until Desh Solar responds.",
    );
  }

  if (cleanText(data.notes)) {
    lines.push("", "*CUSTOMER NOTES*", cleanText(data.notes));
  }

  if (data.fileNames.length) {
    lines.push(
      "",
      "*SELECTED FILES*",
      `${data.fileNames.join(", ")} (share separately after opening WhatsApp)`,
    );
  }

  lines.push(
    "",
    "*FOLLOW-UP REQUEST*",
    "Please review this request and contact me with the next steps.",
    "",
    "Thank you,",
    `*${cleanText(data.name)}*`,
  );

  return lines
    .filter((line): line is string => line !== null)
    .join("\n");
}

export default function ContactPageClient() {
  const router = useRouter();
  const { locale } = useLocale();
  const t = (english: string) => locale === "bn" ? (contactBn[english] ?? english) : english;
  const [route, setRoute] = useState<ContactRoute>("project");
  const [prepareKey, setPrepareKey] = useState<PrepareKey>("residential");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [consent, setConsent] = useState(false);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [projectProperty, setProjectProperty] = useState("Residential");
  const [projectGoal, setProjectGoal] = useState("Solar + Backup");
  const [projectBill, setProjectBill] = useState("");
  const [projectBackup, setProjectBackup] = useState("");
  const [projectPhase, setProjectPhase] = useState("Not sure");
  const [projectConsultType, setProjectConsultType] = useState("Phone consultation");

  const [productCategory, setProductCategory] = useState("Solar Panel");
  const [productModel, setProductModel] = useState("");
  const [productQty, setProductQty] = useState("1");
  const [productInquiryType, setProductInquiryType] = useState("Price / availability");

  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("10:00 AM – 1:00 PM");
  const [visitPurpose, setVisitPurpose] = useState("Product consultation");

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [reference, setReference] = useState("");
  const [whatsAppFallbackUrl, setWhatsAppFallbackUrl] = useState("");
  const [serviceOpen, setServiceOpen] = useState<boolean | null>(null);

  // DESHSOLAR_CONTACT_PRODUCT_DEEPLINK_V1: opening Quick View's Ask About Product selects the product inquiry.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("source")?.trim().toLowerCase() !== "product") return;

    setRoute("product");

    // Form values are text only. The destination form still requires user submission.
    const model = params.get("product")?.trim().slice(0, 240);
    if (model) setProductModel(model);

    const category = params.get("productType")?.trim().toLowerCase();
    const categoryByType: Record<string, string> = {
      panel: "Solar Panel",
      inverter: "Inverter",
      battery: "Lithium Battery",
      system: "Complete Solar System",
      ips: "Accessories / Other",
      portable: "Accessories / Other",
      component: "Accessories / Other",
    };
    if (category && categoryByType[category]) {
      setProductCategory(categoryByType[category]);
    }
  }, []);

  const activeMeta = routeMeta[route];

  useEffect(() => {
    const updateServiceStatus = () => {
      try {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).formatToParts(new Date());
        const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
        const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
        const totalMinutes = hour * 60 + minute;
        setServiceOpen(totalMinutes >= 600 && totalMinutes < 1380);
      } catch {
        setServiceOpen(null);
      }
    };

    const initialTimer = window.setTimeout(updateServiceStatus, 0);
    const interval = window.setInterval(updateServiceStatus, 60_000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, []);

  const detail = useMemo(() => {
    if (route === "project") {
      return `${projectProperty} • ${projectGoal}`;
    }

    if (route === "product") {
      return productModel
        ? `${productCategory} • ${productModel}`
        : productCategory;
    }

    if (route === "support") {
      return "Customer Support Center";
    }

    if (route === "review") {
      return cleanText(reviewText) ? "Review ready" : "Customer feedback";
    }

    return visitDate ? `${visitPurpose} • ${visitDate}` : visitPurpose;
  }, [
    productCategory,
    productModel,
    projectGoal,
    projectProperty,
    route,
    reviewText,
    visitDate,
    visitPurpose,
  ]);

  const scrollToContactRequestStart = () => {
    if (typeof window === "undefined") return;

    // Wait for the selected route UI to render before scrolling.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document
          .getElementById("contact-request-start")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const selectRoute = (nextRoute: ContactRoute, scroll = false) => {
    setRoute(nextRoute);
    setStatus("idle");
    setStatusMessage("");
    setReference("");
    setWhatsAppFallbackUrl("");

    if (scroll) {
      scrollToContactRequestStart();
    }
  };

  const buildAdditionalNotes = (requestReference?: string) => {
    const parts = [`Contact route: ${activeMeta.title}`];

    if (requestReference) {
      parts.push(`Request reference: ${requestReference}`);
    }

    if (route === "project") {
      parts.push(`Property: ${projectProperty}`);
      parts.push(`Primary goal: ${projectGoal}`);
      if (projectBill) parts.push(`Monthly electricity bill: BDT ${projectBill}`);
      if (projectBackup) parts.push(`Desired backup: ${projectBackup} hours`);
      parts.push(`Electrical phase: ${projectPhase}`);
      parts.push(`Preferred consultation: ${projectConsultType}`);
    }

    if (route === "product") {
      parts.push(`Product category: ${productCategory}`);
      if (productModel) parts.push(`Product / model: ${productModel}`);
      parts.push(`Quantity: ${productQty || "1"}`);
      parts.push(`Inquiry type: ${productInquiryType}`);
    }

    if (route === "visit") {
      if (visitDate) parts.push(`Preferred visit date: ${visitDate}`);
      parts.push(`Preferred time: ${visitTime}`);
      parts.push(`Visit purpose: ${visitPurpose}`);
    }

    if (route === "review" && cleanText(reviewText)) {
      parts.push(`Customer review: ${cleanText(reviewText)}`);
    }

    if (cleanText(notes)) {
      parts.push(`Customer notes: ${cleanText(notes)}`);
    }

    if (fileNames.length) {
      parts.push(`Selected files: ${fileNames.join(", ")} (shared separately through the device share sheet)`);
    }

    return parts.join(" | ");
  };

  const createReference = () => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `DS-CONTACT-${yy}${mm}${dd}-${code}`;
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files: File[] = Array.from(event.target.files ?? []);
    setSelectedFiles(files);
    setFileNames(files.map((file) => file.name));
  };

  const shareSelectedFiles = async () => {
    if (!selectedFiles.length) {
      setStatusMessage("No files are selected to share.");
      return;
    }

    if (!("share" in navigator) || !("canShare" in navigator)) {
      setStatusMessage(
        "This browser cannot share files directly. Open WhatsApp and attach the selected images manually.",
      );
      return;
    }

    const shareData: ShareData = {
      files: selectedFiles,
      title: `Desh Solar request ${reference || ""}`.trim(),
      text: reference
        ? `Desh Solar contact request ${reference}`
        : "Desh Solar contact request",
    };

    if (!navigator.canShare(shareData)) {
      setStatusMessage(
        "These files cannot be shared directly from this browser. Open WhatsApp and attach them manually.",
      );
      return;
    }

    try {
      await navigator.share(shareData);
      setStatusMessage(
        "File share opened. Choose WhatsApp and select the Desh Solar conversation to send the images/files.",
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      setStatusMessage(
        "Could not open file sharing. Open WhatsApp and attach the selected images manually.",
      );
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (route === "support") {
      router.push("/customer-support");
      return;
    }

    if (!cleanText(name) || !cleanText(phone)) {
      setStatus("error");
      setStatusMessage("Please add your name and phone number.");
      return;
    }

    if (route === "review" && !cleanText(reviewText)) {
      setStatus("error");
      setStatusMessage("Please write your review before submitting.");
      return;
    }

    if (!consent) {
      setStatus("error");
      setStatusMessage(
        route === "review"
          ? "Please confirm that Desh Solar may store this review and contact you if follow-up is needed."
          : "Please confirm that Desh Solar may use these details to follow up.",
      );
      return;
    }

    if (route === "review") {
      setStatus("submitting");
      setStatusMessage("Saving your review and preparing WhatsApp…");
      setWhatsAppFallbackUrl("");

      const nextReference = createReference().replace("DS-CONTACT", "DS-REVIEW");

      const reviewWhatsAppMessage = [
        "*DESH SOLAR*",
        "*CUSTOMER REVIEW*",
        "--------------------------------",
        "",
        "*REVIEW SUMMARY*",
        whatsappField("Reference", nextReference),
        "",
        "*CUSTOMER DETAILS*",
        whatsappField("Name", cleanText(name)),
        whatsappField("Phone", cleanText(phone)),
        cleanText(email) ? whatsappField("Email", cleanText(email)) : null,
        cleanText(location)
          ? whatsappField("District / City", cleanText(location))
          : null,
        "",
        "*CUSTOMER REVIEW*",
        cleanText(reviewText),
        "",
        "Thank you.",
        `*${cleanText(name)}*`,
      ]
        .filter((line): line is string => line !== null)
        .join("\n");

      const reviewWhatsAppUrl =
        `https://wa.me/${WHATSAPP_NUMBER}` +
        `?text=${encodeURIComponent(reviewWhatsAppMessage)}`;

      // Open immediately from the submit gesture to avoid popup blocking.
      // It is navigated to WhatsApp only after the review is saved.
      const whatsappWindow = window.open("", "_blank");

      if (whatsappWindow) {
        whatsappWindow.opener = null;
      }

      try {
        const response = await fetch("/api/customer-leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recordType: "contact_request",
            reference: nextReference,
            requestType: "Customer Review",
            contactRoute: "review",
            name: cleanText(name),
            phone: cleanText(phone),
            email: cleanText(email),
            districtCity: cleanText(location),
            projectProperty: "",
            projectGoal: "",
            monthlyElectricityBill: "",
            backupHours: "",
            electricalPhase: "",
            preferredConsultation: "",
            productCategory: "",
            productModel: "",
            quantity: "",
            inquiryType: "",
            preferredDate: "",
            preferredTime: "",
            visitPurpose: "",
            messageNotes: cleanText(reviewText),
            attachmentNames: "",
            whatsappNumber: "01754-477488",
            additionalNotes: cleanText(reviewText),
            website: "",
          }),
        });

        const result = (await response.json().catch(() => ({}))) as LeadResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.message || "We could not submit your review right now.");
        }

        setReference(nextReference);
        setStatus("success");

        if (whatsappWindow) {
          whatsappWindow.location.href = reviewWhatsAppUrl;
          setStatusMessage(
            "Review saved. WhatsApp opened with your review — check it and tap Send.",
          );
        } else {
          setWhatsAppFallbackUrl(reviewWhatsAppUrl);
          setStatusMessage(
            "Review saved. Your browser blocked WhatsApp; use the Open WhatsApp button below.",
          );
        }

        window.setTimeout(() => {
          document
            .getElementById("contactResultPanel")
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 30);
      } catch (error) {
        if (whatsappWindow) {
          whatsappWindow.close();
        }

        setWhatsAppFallbackUrl("");
        setStatus("error");
        setStatusMessage(
          error instanceof Error
            ? error.message
            : "We could not submit your review right now. Please try again.",
        );
      }

      return;
    }

    setStatus("submitting");
    setStatusMessage("Saving your request and preparing WhatsApp…");
    setWhatsAppFallbackUrl("");

    const nextReference = createReference();
    const whatsappMessage = buildContactWhatsAppMessage({
      route,
      reference: nextReference,
      activeTitle: activeMeta.title,
      summary: activeMeta.summary,
      name,
      phone,
      email,
      location,
      notes,
      fileNames,
      projectProperty,
      projectGoal,
      projectBill,
      projectBackup,
      projectPhase,
      projectConsultType,
      productCategory,
      productModel,
      productQty,
      productInquiryType,
      visitDate,
      visitTime,
      visitPurpose,
    });

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}` +
      `?text=${encodeURIComponent(whatsappMessage)}`;

    // Open the tab immediately from the submit gesture so browsers do not
    // block it while the lead is being saved. We only navigate it to
    // WhatsApp after the API request succeeds.
    const whatsappWindow = window.open("", "_blank");

    if (whatsappWindow) {
      whatsappWindow.opener = null;
    }

    try {
      const response = await fetch("/api/customer-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordType: "contact_request",
          reference: nextReference,
          requestType: activeMeta.summary,
          contactRoute: route,
          name: cleanText(name),
          phone: cleanText(phone),
          email: cleanText(email),
          districtCity: cleanText(location),
          projectProperty: route === "project" ? projectProperty : "",
          projectGoal: route === "project" ? projectGoal : "",
          monthlyElectricityBill: route === "project" ? cleanText(projectBill) : "",
          backupHours: route === "project" ? cleanText(projectBackup) : "",
          electricalPhase: route === "project" ? projectPhase : "",
          preferredConsultation: route === "project" ? projectConsultType : "",
          productCategory: route === "product" ? productCategory : "",
          productModel: route === "product" ? cleanText(productModel) : "",
          quantity: route === "product" ? cleanText(productQty) || "1" : "",
          inquiryType: route === "product" ? productInquiryType : "",
          preferredDate: route === "visit" ? cleanText(visitDate) : "",
          preferredTime: route === "visit" ? visitTime : "",
          visitPurpose: route === "visit" ? visitPurpose : "",
          messageNotes: cleanText(notes),
          attachmentNames: fileNames.join(", "),
          whatsappNumber: "01754-477488",
          additionalNotes: buildAdditionalNotes(nextReference),
          website: "",
        }),
      });

      const result = (await response.json().catch(() => ({}))) as LeadResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "We could not send the request right now.");
      }

      setReference(nextReference);
      setStatus("success");

      if (whatsappWindow) {
        whatsappWindow.location.href = whatsappUrl;
        setStatusMessage(
          "Request saved. WhatsApp opened with your structured message — review it and tap Send.",
        );
      } else {
        setWhatsAppFallbackUrl(whatsappUrl);
        setStatusMessage(
          "Request saved. Your browser blocked WhatsApp; use the Open WhatsApp button below.",
        );
      }

      window.setTimeout(() => {
        document
          .getElementById("contactResultPanel")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 30);
    } catch (error) {
      if (whatsappWindow) {
        whatsappWindow.close();
      }

      setWhatsAppFallbackUrl("");
      setStatus("error");
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "We could not send the request right now. Please try again or call Desh Solar.",
      );
    }
  };

  return (
    <>
      <div className="demoPage contactHubPage">
        <section className="contactCompactHero">
          <div>
            <div className="demoEyebrow">{t("Contact Desh Solar")}</div>
            <h1>{t("Tell us what you need.")}<span>{t("We’ll route you to the right path.")}</span>
            </h1>
            <p>{t("Product inquiry, complete solar project, existing-system support or Head Office visit — start with the reason you’re contacting Desh Solar.")}</p>
          </div>
        </section>

        <section className="contactRouteSection" id="contact-routes">
          <div className="contactRouteGrid">
            <button
              className={`contactRouteCard ${route === "project" ? "active" : ""}`}
              type="button"
              onClick={() => selectRoute("project", true)}
            >
              <span>{locale === "bn" ? toBanglaDigits("01") : "01"}</span>
              <b>{t("Plan a Solar System")}</b>
              <small>{t("Residential, commercial, industrial, agriculture or custom.")}</small>
            </button>
            <button
              className={`contactRouteCard ${route === "product" ? "active" : ""}`}
              type="button"
              onClick={() => selectRoute("product", true)}
            >
              <span>{locale === "bn" ? toBanglaDigits("02") : "02"}</span>
              <b>{t("Product Inquiry")}</b>
              <small>{t("Ask about a panel, inverter, battery or complete system.")}</small>
            </button>
            <button
              className={`contactRouteCard ${route === "support" ? "active" : ""}`}
              type="button"
              onClick={() => selectRoute("support", true)}
            >
              <span>{locale === "bn" ? toBanglaDigits("03") : "03"}</span>
              <b>{t("Existing System / Support")}</b>
              <small>{t("Warranty, technical, installation or order assistance.")}</small>
            </button>
            <button
              className={`contactRouteCard ${route === "visit" ? "active" : ""}`}
              type="button"
              onClick={() => selectRoute("visit", true)}
            >
              <span>{locale === "bn" ? toBanglaDigits("04") : "04"}</span>
              <b>{t("Visit Desh Solar")}</b>
              <small>{t("Head Office consultation and in-person discussion.")}</small>
            </button>
            <button
              className={`contactRouteCard ${route === "review" ? "active" : ""}`}
              type="button"
              onClick={() => selectRoute("review", true)}
            >
              <span>{locale === "bn" ? toBanglaDigits("05") : "05"}</span>
              <b>{t("Review Desh Solar")}</b>
              <small>{t("Share your experience and feedback with Desh Solar.")}</small>
            </button>
          </div>
        </section>

        <section
          className={`contactConsultationSection ${route === "support" ? "supportOnly" : ""}`}
          id="consultation"
        >
          <div className="contactFormCard" id="contact-request-start">
            <div className="contactFormHead">
              <div>
                <div className="demoEyebrow">{route === "review" ? t("Customer Review") : t("Contact & Consultation Request")}</div>
                <h2>{t(activeMeta.title)}</h2>
                <p>{t(activeMeta.intro)}</p>
              </div>
              <span className="contactDemoBadge">
                {route === "support" ? t("Guided Support • Dedicated workflow") : t("Website Request • Secure submission")}
              </span>
            </div>

            <form id="advancedContactForm" noValidate onSubmit={handleSubmit}>
              {route === "support" ? (
                <div className="contactSupportRedirectOnly">
                  <div className="supportRouteMessage">
                    <span>?</span>
                    <div>
                      <small>{t("EXISTING CUSTOMER / SYSTEM SUPPORT")}</small>
                      <h3>{t("Use the guided Customer Support Center.")}</h3>
                      <p>{t("Warranty, installation, order/delivery, product support and system issues use a dedicated support workflow. Continue there so Desh Solar receives the correct technical context.")}</p>
                      <Link className="demoBtn" href="/customer-support">{t("Open Customer Support →")}</Link>
                    </div>
                  </div>
                </div>
              ) : (
                <>
              <div className="contactFormGrid">
                <label>{t("Full Name")}<input
                    name="name"
                    placeholder={t("Your name")}
                    required
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label>{t("Phone")}<input
                    name="phone"
                    placeholder={locale === "bn" ? "০১XXXXXXXXX" : "01XXXXXXXXX"}
                    required
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </label>
                <label>{t("Email")}<input
                    name="email"
                    placeholder={t("Optional")}
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <label>{t("District / City")}<input
                    name="location"
                    placeholder={t("Dhaka, Chattogram, etc.")}
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                </label>
              </div>

              <div className={`contactDynamicBlock ${route === "project" ? "active" : ""}`}>
                <div className="contactBlockTitle">
                  <span>{t("PROJECT DETAILS")}</span>
                  <b>{t("What are you planning?")}</b>
                </div>
                <div className="contactFormGrid">
                  <label>{t("Property Type")}<select value={projectProperty} onChange={(event) => setProjectProperty(event.target.value)}>
                      <option value="Residential">{t("Residential")}</option>
                      <option value="Commercial">{t("Commercial / Office")}</option>
                      <option value="Industrial">{t("Factory / Industrial")}</option>
                      <option value="Agriculture">{t("Agriculture / Irrigation")}</option>
                      <option value="Filling Station">{t("Filling Station")}</option>
                      <option value="Other">{t("Other / Off-Grid")}</option>
                    </select>
                  </label>
                  <label>{t("Primary Goal")}<select value={projectGoal} onChange={(event) => setProjectGoal(event.target.value)}>
                      <option value="Solar + Backup">{t("Solar + Backup")}</option>
                      <option value="Reduce Electricity Bill">{t("Reduce Electricity Bill")}</option>
                      <option value="Backup Only">{t("Backup Only")}</option>
                      <option value="Solar Pumping">{t("Solar Pumping")}</option>
                      <option value="Complete Solar System">{t("Complete Solar System")}</option>
                      <option value="Technical Consultation">{t("Technical Consultation")}</option>
                    </select>
                  </label>
                  <label>{t("Approx. Monthly Electricity Bill (৳)")}<input min="0" placeholder={t("Optional")} type="number" value={projectBill} onChange={(event) => setProjectBill(event.target.value)} />
                  </label>
                  <label>{t("Desired Backup (hours)")}<input min="0" placeholder={t("Optional")} step=".5" type="number" value={projectBackup} onChange={(event) => setProjectBackup(event.target.value)} />
                  </label>
                  <label>{t("Electrical Phase")}<select value={projectPhase} onChange={(event) => setProjectPhase(event.target.value)}>
                      <option value="Not sure">{t("Not sure")}</option>
                      <option value="Single phase">{t("Single phase")}</option>
                      <option value="Three phase">{t("Three phase")}</option>
                    </select>
                  </label>
                  <label>{t("Preferred Consultation")}<select value={projectConsultType} onChange={(event) => setProjectConsultType(event.target.value)}>
                      <option value="Phone consultation">{t("Phone consultation")}</option>
                      <option value="Head Office consultation">{t("Head Office consultation")}</option>
                      <option value="Site discussion">{t("Site discussion")}</option>
                    </select>
                  </label>
                </div>
                <div className="builderBridge">
                  <div>
                    <small>{t("NOT SURE WHAT SYSTEM YOU NEED?")}</small>
                    <b>{t("Build a preliminary load + backup + roof profile first.")}</b>
                  </div>
                  <Link href="/build-your-system">{t("Open Build Your System →")}</Link>
                </div>
              </div>

              <div className={`contactDynamicBlock ${route === "product" ? "active" : ""}`}>
                <div className="contactBlockTitle">
                  <span>{t("PRODUCT INQUIRY")}</span>
                  <b>{t("Which product are you asking about?")}</b>
                </div>
                <div className="contactFormGrid">
                  <label>{t("Product Category")}<select value={productCategory} onChange={(event) => setProductCategory(event.target.value)}>
                      <option value="Solar Panel">{t("Solar Panel")}</option>
                      <option value="Inverter">{t("Inverter")}</option>
                      <option value="Lithium Battery">{t("Lithium Battery")}</option>
                      <option value="Complete Solar System">{t("Complete Solar System")}</option>
                      <option value="Solar Pump / Controller">{t("Solar Pump / Controller")}</option>
                      <option value="Accessories / Other">{t("Accessories / Other")}</option>
                    </select>
                  </label>
                  <label>{t("Product / Model")}<input placeholder={t("Model name if known")} type="text" value={productModel} onChange={(event) => setProductModel(event.target.value)} />
                  </label>
                  <label>{t("Quantity")}<input
                    min={locale === "bn" ? undefined : "1"}
                    inputMode="numeric"
                    pattern={locale === "bn" ? "[0-9০-৯]*" : undefined}
                    type={locale === "bn" ? "text" : "number"}
                    value={locale === "bn" ? toBanglaDigits(productQty) : productQty}
                    onChange={(event) => {
                      const digits = event.target.value.replace(/[০-৯]/g, (digit) => String("০১২৩৪৫৬৭৮৯".indexOf(digit)));
                      if (/^\d*$/.test(digits)) setProductQty(digits);
                    }}
                  />
                  </label>
                  <label>{t("Inquiry Type")}<select value={productInquiryType} onChange={(event) => setProductInquiryType(event.target.value)}>
                      <option value="Price / availability">{t("Price / availability")}</option>
                      <option value="Compatibility">{t("Compatibility")}</option>
                      <option value="Technical specification">{t("Technical specification")}</option>
                      <option value="Bulk / project quantity">{t("Bulk / project quantity")}</option>
                    </select>
                  </label>
                </div>
                <Link className="contactInlineLink" href="/products">{t("Browse Products before sending an inquiry →")}</Link>
              </div>

              <div className={`contactDynamicBlock ${route === "visit" ? "active" : ""}`}>
                <div className="contactBlockTitle">
                  <span>{t("SHOWROOM VISIT")}</span>
                  <b>{t("Request a consultation window.")}</b>
                </div>
                <div className="contactFormGrid">
                  <label>{t("Preferred Date")}<input type="date" value={visitDate} onChange={(event) => setVisitDate(event.target.value)} />
                  </label>
                  <label>{t("Preferred Time Window")}<select value={visitTime} onChange={(event) => setVisitTime(event.target.value)}>
                      <option value="10:00 AM – 1:00 PM">{t("10:00 AM – 1:00 PM")}</option>
                      <option value="1:00 PM – 4:00 PM">{t("1:00 PM – 4:00 PM")}</option>
                      <option value="4:00 PM – 7:00 PM">{t("4:00 PM – 7:00 PM")}</option>
                      <option value="7:00 PM – 10:00 PM">{t("7:00 PM – 10:00 PM")}</option>
                    </select>
                  </label>
                  <label>{t("Visit Purpose")}<select value={visitPurpose} onChange={(event) => setVisitPurpose(event.target.value)}>
                      <option value="Product consultation">{t("Product consultation")}</option>
                      <option value="Complete system discussion">{t("Complete system discussion")}</option>
                      <option value="Technical consultation">{t("Technical consultation")}</option>
                      <option value="Customer support">{t("Customer support")}</option>
                    </select>
                  </label>
                </div>
                <div className="visitNote">
                  {t("This is a consultation request only. It is not a confirmed appointment until Desh Solar confirms it.")}
                </div>
              </div>

              <div className={`contactDynamicBlock ${route === "review" ? "active" : ""}`}>
                <div className="contactBlockTitle">
                  <span>{t("CUSTOMER REVIEW")}</span>
                  <b>{t("Tell us about your experience with Desh Solar.")}</b>
                </div>
                <div className="contactReviewForm">
                  <label className="contactNotesLabel contactReviewTextLabel">
                    {t("Your Review")}
                    <textarea
                      placeholder={t("Write your review here...")}
                      rows={7}
                      value={reviewText}
                      onChange={(event) => setReviewText(event.target.value)}
                    />
                  </label>
                </div>
              </div>

              {route !== "review" && (
                <>
              <div className="contactUploadArea">
                <div>
                  <small>{t("OPTIONAL PROJECT FILES / PHOTOS")}</small>
                  <b>{t("Roof photo, electricity bill, existing equipment photo or project note.")}</b>
                  <span>{t("After the request is saved, use the file-share button to send these images/files through WhatsApp.")}</span>
                </div>
                <label className="contactUploadButton">
                  {t("Choose Files")}
                  <input accept="image/*,.pdf" multiple type="file" onChange={handleFiles} />
                </label>
                <div className="contactFileNames">
                  {fileNames.length ? fileNames.join(", ") : t("No files selected.")}
                </div>
              </div>

              <label className="contactNotesLabel">{t("Project / Product / Visit Notes")}<textarea
                  placeholder={t("Tell Desh Solar anything else that would help understand the request.")}
                  rows={5}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                />
              </label>
                </>
              )}

              <div className="contactConsentRow">
                <label>
                  <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                  {route === "review"
                    ? t("I agree that Desh Solar may store this review and contact me if follow-up is needed.")
                    : t("I agree that Desh Solar may use these details to respond to this request.")}
                </label>
              </div>

              <div className="contactSubmitRow">
                <button className="demoBtn" type="submit" disabled={status === "submitting"}>
                  {status === "submitting"
                    ? t("Preparing WhatsApp…")
                    : route === "review"
                      ? t("Submit Review via WhatsApp →")
                      : t("Send Request via WhatsApp →")}
                </button>
                <span className={status === "success" ? "success" : ""}>{t(statusMessage)}</span>
              </div>
                </>
              )}
            </form>
          </div>

          {route !== "support" && (
            <aside className="contactSummaryCard">
              <div className="contactSummarySticky">
                <small>{t("LIVE REQUEST SUMMARY")}</small>
                <h3>{t(activeMeta.summary)}</h3>
                <div className="summaryRows">
                  <div><span>{t("Name")}</span><b>{cleanText(name) || t("Not provided")}</b></div>
                  <div><span>{t("Phone")}</span><b>{cleanText(phone) || t("Not provided")}</b></div>
                  <div><span>{t("Location")}</span><b>{cleanText(location) || t("Not provided")}</b></div>
                  <div><span>{t("Route")}</span><b>{t(activeMeta.title)}</b></div>
                  <div><span>{route === "review" ? t("Review") : t("Project / Product")}</span><b>{localizeDetail(detail, t)}</b></div>
                  <div><span>{t("Status")}</span><b>{status === "success" ? t("Sent") : t("Draft")}</b></div>
                </div>
                <div className="summaryNextStep">
                  <small>{t("NEXT BEST STEP")}</small>
                  <b>{t(activeMeta.next)}</b>
                </div>
                {activeMeta.link && (
                  activeMeta.link.startsWith("#") ? (
                    <a href={activeMeta.link}>{t(activeMeta.linkLabel)}</a>
                  ) : (
                    <Link href={activeMeta.link}>{t(activeMeta.linkLabel)}</Link>
                  )
                )}
              </div>
            </aside>
          )}
        </section>

        {status === "success" && (
          <section className="contactResultPanel" id="contactResultPanel">
            <div>
              <div className="demoEyebrow">{t("Request Saved")}</div>
              <h2>
                {route === "review"
                  ? t("Your review is ready on WhatsApp.")
                  : t("Your structured WhatsApp request is ready.")}
              </h2>
              <p>
                {route === "review"
                  ? t("Your review was saved first. Check the prepared WhatsApp message and tap Send to share it with Desh Solar.")
                  : t("Your contact details were saved first. Review the prepared WhatsApp message and tap Send. If you selected images or files, share them from the button below as a second step.")}
              </p>
              <div className="contactResultActions">
                {whatsAppFallbackUrl && (
                  <a
                    className="demoBtn"
                    href={whatsAppFallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >{t("Open WhatsApp →")}</a>
                )}
                {route !== "review" && selectedFiles.length > 0 && (
                  <button
                    className="demoBtn secondary"
                    type="button"
                    onClick={shareSelectedFiles}
                  >{t("Share Selected Files →")}</button>
                )}
              </div>
            </div>
            <div className="contactResultRef">
              <small>{route === "review" ? t("REVIEW REFERENCE") : t("REQUEST REFERENCE")}</small>
              <b>{reference}</b>
              <span>{t(activeMeta.title)} • {localizeDetail(detail, t)}</span>
            </div>
          </section>
        )}

        <section className="contactReachGrid">
          <div className="contactPhonePanel">
            <div>
              <div className="demoEyebrow">{t("Direct Contact")}</div>
              <h2>{t("Need to speak with someone?")}</h2>
              <p>{t("Call Desh Solar directly during service hours using either contact number.")}</p>
            </div>
            <div className="directPhone">
              <small>{t("DESH SOLAR CONTACT")}</small>
              <div className="directPhoneNumbers">
                <a href="tel:0255168220">{locale === "bn" ? toBanglaDigits("0255168220") : "0255168220"}</a>
                <a href="tel:01754477488">{locale === "bn" ? toBanglaDigits("01754-477488") : "01754-477488"}</a>
              </div>
            </div>
          </div>

          <aside className="contactSocialPanel">
            <div className="directContactSocials">
              <small>{t("EMAIL & SOCIAL MEDIA")}</small>
              <div
                className="socialLinks footerContactSocials contactOfficeSocials"
                aria-label="Desh Solar social media and messaging"
              >
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=info.deshsolar@gmail.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Gmail to email Desh Solar at info.deshsolar@gmail.com"
                  title="Email info.deshsolar@gmail.com"
                  className="socialGmail"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="socialGmailIcon"
                  >
                    <path d="M3.5 6.4 12 12.6l8.5-6.2" fill="none" stroke="#EA4335" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.5 6.4V18h3.2V8.75" fill="none" stroke="#4285F4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M20.5 6.4V18h-3.2V8.75" fill="none" stroke="#34A853" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3.5 6.4 12 12.6" fill="none" stroke="#FBBC04" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M12 12.6 20.5 6.4" fill="none" stroke="#EA4335" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>

                <a
                  href="https://www.facebook.com/deshsolar71"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Desh Solar on Facebook"
                  title="Facebook"
                  className="socialFacebook"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M13.5 22v-9h3l.5-3.5h-3.5V7.25c0-1 .28-1.75 1.8-1.75H17V2.38c-.3-.04-1.35-.13-2.58-.13-2.55 0-4.3 1.55-4.3 4.42V9.5H7.25V13h2.87v9h3.38Z" />
                  </svg>
                </a>

                <a
                  href="https://www.linkedin.com/deshsolar71"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Desh Solar on LinkedIn"
                  title="LinkedIn"
                  className="socialLinkedin"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5.34 7.31A2.31 2.31 0 1 0 5.34 2.7a2.31 2.31 0 0 0 0 4.62ZM3.35 21h3.98V9H3.35v12Zm6.46 0h3.98v-6.69c0-1.76.33-3.47 2.52-3.47 2.16 0 2.19 2.02 2.19 3.58V21h3.98v-7.42c0-3.65-.79-6.46-5.05-6.46-2.05 0-3.42 1.12-3.98 2.18h-.05V9H9.81v12Z" />
                  </svg>
                </a>

                <a
                  href="https://www.youtube.com/@DeshSolar71"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Desh Solar on YouTube"
                  title="YouTube"
                  className="socialYoutube"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.13-2.14C19.49 3.54 12 3.54 12 3.54s-7.49 0-9.37.51A3.02 3.02 0 0 0 .5 6.19 31.46 31.46 0 0 0 0 12a31.46 31.46 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.13 2.14c1.88.51 9.37.51 9.37.51s7.49 0 9.37-.51a3.02 3.02 0 0 0 2.13-2.14A31.46 31.46 0 0 0 24 12a31.46 31.46 0 0 0-.5-5.81ZM9.6 15.62V8.38L15.82 12 9.6 15.62Z" />
                  </svg>
                </a>

                <a
                  href="https://wa.me/8801754477488"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Chat with Desh Solar on WhatsApp"
                  title="WhatsApp: 01754-477488"
                  className="socialWhatsapp"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.52 3.48A11.82 11.82 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.59 5.95L.05 24l6.28-1.65a11.9 11.9 0 0 0 5.74 1.46h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.18-3.49-8.4ZM12.08 21.8h-.01a9.88 9.88 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.23-.37a9.88 9.88 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.9-9.9a9.82 9.82 0 0 1 7 2.9 9.83 9.83 0 0 1 2.9 7c-.01 5.45-4.45 9.87-9.92 9.87Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47a8.92 8.92 0 0 1-1.65-2.05c-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.08 1.76-.72 2.01-1.41.25-.69.25-1.28.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                </a>

                <a
                  href="https://imo.im/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Contact Desh Solar on imo at 01754-477488"
                  title="imo: 01754-477488"
                  className="socialImo"
                >
                  <Image
                    src="/assets/imo-icon.png"
                    alt=""
                    width={24}
                    height={24}
                    className="socialImoLogo"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
          </aside>
        </section>

        <section className="showroomSection" id="showroom">
          <div className="showroomMap">
            <iframe
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.google.com/maps?q=Navana%20Zohura%20Square%2C%20Bangla%20Motor%2C%20Dhaka%2C%20Bangladesh&output=embed"
              title="Desh Solar Head Office location"
            />
          </div>
          <div className="showroomCopy">
            <div className="demoEyebrow">{t("Visit Desh Solar")}</div>
            <h2>{t("Head Office")}</h2>
            <p>{t("Visit our head office for product consultation, complete-system discussion, project planning or customer-support needs.")}</p>
            <div className="showroomDetails">
              <div className="showroomAddress">
                <small>{t("ADDRESS")}</small>
                <b>{t("28, Kazi Nazrul Islam Avenue")}</b>
                <span>{t("Navana Zohura Square, Abasik Gate, Ground Floor, Bangla Motor, Dhaka-1205")}</span>
              </div>
              <div className="showroomHours">
                <small>{t("SERVICE HOURS")}</small>
                <b>{t("10:00 AM – 11:00 PM")}</b>
                <span>{t("7 days/week • Dhaka time")}</span>
                <strong className={`showroomHoursStatus${serviceOpen === false ? " closed" : ""}`}>
                  <i aria-hidden="true" />
                  {serviceOpen === true
                    ? t("Open now")
                    : serviceOpen === false
                      ? t("Closed now • Opens at 10:00 AM")
                      : t("Service hours")}
                </strong>
              </div>
            </div>
            <div className="demoActions">
              <button className="demoBtn" type="button" onClick={() => selectRoute("visit", true)}>{t("Request Visit Consultation →")}</button>
            </div>
          </div>
        </section>
        
        <section className="prepareSection">
          <div className="contactSectionHead">
            <div>
              <div className="demoEyebrow">{t("Before You Contact Us")}</div>
              <h2>{t("A little preparation makes the consultation more useful.")}</h2>
              <p>{t("Select a project type to see the information that will help Desh Solar understand the requirement faster.")}</p>
            </div>
          </div>
          <div className="prepareTabs">
            {(["residential", "commercial", "industrial", "agriculture"] as PrepareKey[]).map((key) => (
              <button
                className={prepareKey === key ? "active" : ""}
                key={key}
                type="button"
                onClick={() => setPrepareKey(key)}
              >
                {t(key.charAt(0).toUpperCase() + key.slice(1))}
              </button>
            ))}
          </div>
          <div className="prepareContent">
            <div className="prepareChecklist">
              {prepareData[prepareKey].map(([title, body], index) => (
                <article key={title}>
                  <span>{locale === "bn" ? toBanglaDigits(`0${index + 1}`) : `0${index + 1}`}</span>
                  <div><b>{t(title)}</b><p>{t(body)}</p></div>
                </article>
              ))}
            </div>
            <div className="prepareAction">
              <small>{t("OPTIONAL")}</small>
              <h3>{t("Prepare the technical numbers first.")}</h3>
              <p>{t("Use the Engineering Lab or Build Your System to calculate a better preliminary profile before contacting Desh Solar.")}</p>
              <div className="demoActions">
                <Link className="demoBtn" href="/engineering-lab">{t("Engineering Lab →")}</Link>
                <Link className="demoBtn secondary" href="/build-your-system">{t("Build Your System →")}</Link>
              </div>
            </div>
          </div>
        </section>

      </div>

      <section className="contactFutureBand">
        <div className="countryMark">{t("BD")}</div>
        <small>{t("Desh Solar • Bangladesh")}</small>
        <h2>{t("POWERING BANGLADESH FORWARD.")}</h2>
      </section>
    </>
  );
}
