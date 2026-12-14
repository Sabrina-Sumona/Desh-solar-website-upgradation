"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { localizeCatalogUiText, localizeCatalogUiTitle } from "@/lib/i18n/catalogUiLocalization";

import Image from "next/image";
import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import styles from "./CheckoutClient.module.css";

type CartItem = {
  id: string;
  name: string;
  price: number;
  priceText: string;
  image: string;
  category: string;
  quoteOnly: boolean;
  qty: number;
};

type CheckoutForm = {
  name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
  service: "product-only" | "delivery" | "installation";
  notes: string;
  agree: boolean;
};

const CART_KEY = "deshSolarCartV1";
const WHATSAPP_NUMBER = "8801754477488";

const INITIAL_FORM: CheckoutForm = {
  name: "",
  phone: "",
  email: "",
  district: "",
  address: "",
  service: "product-only",
  notes: "",
  agree: false,
};

function money(value: number) {
  return `৳ ${Math.round(value).toLocaleString("en-US")}`;
}

function readCart(): CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(CART_KEY) || "[]"
    );

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map((item) => ({
        id: String(item?.id ?? ""),
        name: String(item?.name ?? "Product"),
        price: Number(item?.price ?? 0) || 0,
        priceText: String(
          item?.priceText ?? "Contact for price"
        ),
        image: String(item?.image ?? ""),
        category: String(
          item?.category ?? "Product"
        ),
        quoteOnly: Boolean(item?.quoteOnly),
        qty: Math.max(
          1,
          Math.floor(Number(item?.qty) || 1)
        ),
      }))
      .filter((item) => item.id);
  } catch {
    return [];
  }
}

function normalizeBangladeshPhone(
  value: string
) {
  const digits =
    value.replace(/\D/g, "");

  if (
    /^01[3-9]\d{8}$/.test(
      digits
    )
  ) {
    return `+88${digits}`;
  }

  if (
    /^8801[3-9]\d{8}$/.test(
      digits
    )
  ) {
    return `+${digits}`;
  }

  return null;
}

function isValidPhone(value: string) {
  return (
    normalizeBangladeshPhone(
      value
    ) !== null
  );
}

function isValidEmail(value: string) {
  if (!value.trim()) {
    return true;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value.trim()
  );
}

function serviceLabel(
  value: CheckoutForm["service"]
) {
  if (value === "delivery") {
    return "Product + Delivery";
  }

  if (value === "installation") {
    return "Product + Delivery + Installation";
  }

  return "Product Only";
}

function whatsappField(
  label: string,
  value: string
) {
  return `*${label}:* ${value}`;
}

function buildWhatsAppMessage(
  items: CartItem[],
  form: CheckoutForm,
  subtotal: number,
  hasQuoteItems: boolean
) {
  const totalQuantity = items.reduce(
    (total, item) => total + item.qty,
    0
  );

  const requestType = hasQuoteItems
    ? "Order + Quotation"
    : "Order";

  const itemLines = items.flatMap(
    (item, index) => {
      const unitPrice = item.quoteOnly
        ? "Quotation required"
        : money(item.price);

      const lineTotal = item.quoteOnly
        ? "Quotation required"
        : money(item.price * item.qty);

      return [
        `*${index + 1}. ${item.name}*`,
        whatsappField(
          "Quantity",
          String(item.qty)
        ),
        whatsappField(
          "Unit Price",
          unitPrice
        ),
        whatsappField(
          "Line Total",
          lineTotal
        ),
        "",
      ];
    }
  );

  return [
    "*DESH SOLAR*",
    hasQuoteItems
      ? "*ORDER + QUOTATION CONFIRMATION*"
      : "*ORDER CONFIRMATION*",
    "--------------------------------",
    "",
    "*CUSTOMER DETAILS*",
    whatsappField("Name", form.name),
    whatsappField("Phone", form.phone),
    ...(form.email.trim()
      ? [
          whatsappField(
            "Email",
            form.email.trim()
          ),
        ]
      : []),
    "",
    "*DELIVERY / INSTALLATION*",
    whatsappField(
      "District / Area",
      form.district
    ),
    ...(form.address.trim()
      ? [
          whatsappField(
            "Full Address",
            form.address.trim()
          ),
        ]
      : []),
    whatsappField(
      "Service",
      serviceLabel(form.service)
    ),
    "",
    "*ORDER ITEMS*",
    ...itemLines,
    "*ORDER SUMMARY*",
    whatsappField(
      "Request Type",
      requestType
    ),
    whatsappField(
      "Products",
      String(items.length)
    ),
    whatsappField(
      "Total Quantity",
      String(totalQuantity)
    ),
    whatsappField(
      hasQuoteItems
        ? "Priced Subtotal"
        : "Subtotal",
      money(subtotal)
    ),
    hasQuoteItems
      ? ""
      : null,
    hasQuoteItems
      ? "Note: One or more products require a final quotation."
      : null,
    "",
    form.notes.trim()
      ? "*CUSTOMER NOTES*"
      : null,
    form.notes.trim()
      ? form.notes.trim()
      : null,
    form.notes.trim()
      ? ""
      : null,
    "*DESH SOLAR TO CONFIRM*",
    "- Product availability",
    "- Final price / quotation",
    "- Delivery charge and schedule",
    "- Installation scope and cost, if applicable",
    "- Product and system compatibility",
    "",
    "Please review and confirm my order.",
    "",
    "Thank you,",
    `*${form.name}*`,
  ]
    .filter(
      (line): line is string =>
        line !== null
    )
    .join("\n");
}

export default function CheckoutClient() {
  const { t, locale } = useLocale();
  // DESHSOLAR_CHECKOUT_BN_V1: display-only formatting; order data and WhatsApp remain canonical.
  const displayNumber = (value: number | string) => locale === "bn"
    ? String(value).replace(/[0-9]/g, d => "০১২৩৪৫৬৭৮৯"[Number(d)]) : String(value);
  const displayMoney = (value: number) => locale === "bn"
    ? `৳ ${Math.round(value).toLocaleString("bn-BD")}` : money(value);
  const displayName = (value: string) => localizeCatalogUiTitle(value, locale);
  const displayCategory = (value: string) => localizeCatalogUiText(t(value), locale);
  const errorTranslations: Record<string, string> = {
    "Please enter your full name.": "আপনার পূর্ণ নাম লিখুন।",
    "Please enter your phone number.": "আপনার ফোন নম্বর লিখুন।",
    "Enter a valid Bangladesh mobile number.": "বাংলাদেশের একটি বৈধ মোবাইল নম্বর লিখুন।",
    "Enter a valid email address.": "একটি বৈধ ইমেইল ঠিকানা লিখুন।",
    "Please enter your district or area.": "আপনার জেলা বা এলাকার নাম লিখুন।",
    "Please confirm the order and contact-details notice.": "অর্ডার ও যোগাযোগের তথ্যসংক্রান্ত নোটিশে সম্মতি দিন।",
    "Could not save your contact information. Please try again.": "আপনার যোগাযোগের তথ্য সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।",
    "Too many order requests were sent from this connection. Please wait a few minutes and try again.": "এই সংযোগ থেকে অনেক অর্ডার অনুরোধ পাঠানো হয়েছে। কয়েক মিনিট পর আবার চেষ্টা করুন।",
  };
  const displayError = (value: string) => locale === "bn" ? (errorTranslations[value] ?? t(value)) : value;
  const [items, setItems] = useState<CartItem[]>([]);
  const [form, setForm] =
    useState<CheckoutForm>(INITIAL_FORM);
  const [hydrated, setHydrated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [whatsAppFallbackUrl, setWhatsAppFallbackUrl] =
    useState("");
  const [savingLead, setSavingLead] = useState(false);
  const [leadSaveError, setLeadSaveError] =
    useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<
    Partial<Record<keyof CheckoutForm, string>>
  >({});

  useEffect(() => {
    const syncCart = () => {
      setItems(readCart());
    };

    const initialFrame = window.requestAnimationFrame(() => {
      syncCart();
      setHydrated(true);
    });

    window.addEventListener(
      "deshsolar:cartchange",
      syncCart
    );
    window.addEventListener("storage", syncCart);

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener(
        "deshsolar:cartchange",
        syncCart
      );
      window.removeEventListener(
        "storage",
        syncCart
      );
    };
  }, []);

  const itemCount = useMemo(
    () =>
      items.reduce(
        (total, item) => total + item.qty,
        0
      ),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          (item.quoteOnly
            ? 0
            : item.price * item.qty),
        0
      ),
    [items]
  );

  const hasQuoteItems = useMemo(
    () =>
      items.some((item) => item.quoteOnly),
    [items]
  );

  const updateField = <K extends keyof CheckoutForm>(
    key: K,
    value: CheckoutForm[K]
  ) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    if (errors[key]) {
      setErrors((current) => ({
        ...current,
        [key]: undefined,
      }));
    }

    setSubmitted(false);
    setWhatsAppFallbackUrl("");
  };

  const validate = () => {
    const nextErrors: Partial<
      Record<keyof CheckoutForm, string>
    > = {};

    if (!form.name.trim()) {
      nextErrors.name =
        "Please enter your full name.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone =
        "Please enter your phone number.";
    } else if (!isValidPhone(form.phone)) {
      nextErrors.phone =
        "Enter a valid Bangladesh mobile number.";
    }

    if (!isValidEmail(form.email)) {
      nextErrors.email =
        "Enter a valid email address.";
    }

    if (!form.district.trim()) {
      nextErrors.district =
        "Please enter your district or area.";
    }

    if (!form.agree) {
      nextErrors.agree =
        "Please confirm the order and contact-details notice.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!items.length || savingLead) {
      return;
    }

    if (!validate()) {
      return;
    }

    setLeadSaveError("");
    setSubmitted(false);
    setWhatsAppFallbackUrl("");
    setSavingLead(true);

    const normalizedPhone =
      normalizeBangladeshPhone(
        form.phone
      );

    const normalizedEmail =
      form.email
        .trim()
        .toLowerCase();

    if (!normalizedPhone) {
      setErrors((current) => ({
        ...current,
        phone:
          "Enter a valid Bangladesh mobile number.",
      }));

      return;
    }

    const normalizedForm = {
      ...form,
      phone: normalizedPhone,
      email: normalizedEmail,
    };

    const message = buildWhatsAppMessage(
      items,
      normalizedForm,
      subtotal,
      hasQuoteItems
    );

    const url =
      `https://wa.me/${WHATSAPP_NUMBER}` +
      `?text=${encodeURIComponent(message)}`;

    const whatsappWindow = window.open(
      "",
      "_blank"
    );

    if (whatsappWindow) {
      whatsappWindow.opener = null;
    }

    try {
      const response = await fetch(
        "/api/customer-leads",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            phone: normalizedPhone,
            email: normalizedEmail,
            address: form.district.trim(),
            fullAddress: form.address.trim(),
            additionalNotes: form.notes.trim(),
            website,
          }),
        }
      );

      if (!response.ok) {
        let message =
          "Could not save your contact information. Please try again.";

        try {
          const errorData =
            await response.json();

          if (
            errorData?.code ===
            "RATE_LIMITED"
          ) {
            message =
              "Too many order requests were sent from this connection. Please wait a few minutes and try again.";
          } else if (
            typeof errorData?.message ===
            "string" &&
            errorData.message.trim()
          ) {
            message =
              errorData.message.trim();
          }
        } catch {
          // Keep the safe fallback message.
        }

        throw new Error(message);
      }

      setSubmitted(true);

      if (whatsappWindow) {
        whatsappWindow.location.href = url;
      } else {
        setWhatsAppFallbackUrl(url);
      }
    } catch (error) {
      if (whatsappWindow) {
        whatsappWindow.close();
      }

      setWhatsAppFallbackUrl("");

      setLeadSaveError(
        error instanceof Error
          ? error.message
          : "Could not save your contact information. Please try again."
      );
    } finally {
      setSavingLead(false);
    }
  };

  if (!hydrated) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>{t("Loading checkout…")}</div>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className={styles.page}>
        <section className={styles.empty}>
          <span>{t("CHECKOUT")}</span>
          <h1>{t("Your cart is empty.")}</h1>
          <p>
            {locale === "bn" ? "চেকআউটে যাওয়ার আগে পণ্য বা সম্পূর্ণ সোলার সিস্টেম কার্টে যোগ করুন।" : "Add products or a complete solar system before continuing to checkout."}
          </p>
          <Link href="/products">{t("Browse Products →")}</Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.shell}>
          <span className={styles.eyebrow}>{t("CHECKOUT")}</span>

          <h1>{t("Review your solar request.")}</h1>

          <p>
            {locale === "bn" ? "যোগাযোগের তথ্য, ডেলিভারি বা ইনস্টলেশনের স্থান এবং নির্বাচিত পণ্য নিশ্চিত করুন। অর্ডার চূড়ান্ত করার আগে স্টক, প্রযুক্তিগত সামঞ্জস্য, ডেলিভারি, ইনস্টলেশন ও মূল্য নিশ্চিত করা হবে।" : "Confirm your contact details, delivery or installation location, and selected products. Final stock, technical compatibility, delivery, installation scope and quotation are confirmed by Desh Solar before the order is finalized."}
          </p>
        </div>
      </section>

      <section className={styles.checkoutSection}>
        <div
          className={`${styles.shell} ${styles.layout}`}
        >
          <form
            id="checkoutForm"
            className={styles.form}
            onSubmit={handleSubmit}
            noValidate
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: "-10000px",
                top: "auto",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              <label>
                Website
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(event) =>
                    setWebsite(
                      event.target.value
                    )
                  }
                  autoComplete="off"
                  tabIndex={-1}
                />
              </label>
            </div>

            <section className={styles.panel}>
              <header className={styles.panelHeader}>
                <span>{displayNumber("01")}</span>
                <div>
                  <small>{t("CONTACT DETAILS")}</small>
                  <h2>{t("Who should we contact?")}</h2>
                </div>
              </header>

              <div className={styles.fields}>
                <label>
                  <span>
                    {t("Full Name")} <b>*</b>
                  </span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateField(
                        "name",
                        event.target.value
                      )
                    }
                    placeholder={t("Your full name")}
                    autoComplete="name"
                  />
                  {errors.name && (
                    <small className={styles.error}>
                      {displayError(errors.name)}
                    </small>
                  )}
                </label>

                <label>
                  <span>
                    {t("Phone Number")} <b>*</b>
                  </span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) =>
                      updateField(
                        "phone",
                        event.target.value
                      )
                    }
                    placeholder={locale === "bn" ? "০১XXXXXXXXX অথবা +৮৮০১XXXXXXXXX" : "01XXXXXXXXX or +8801XXXXXXXXX"}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  {errors.phone && (
                    <small className={styles.error}>
                      {displayError(errors.phone)}
                    </small>
                  )}
                </label>

                <label className={styles.fullField}>
                  <span>{t("Email Address")}</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      updateField(
                        "email",
                        event.target.value
                      )
                    }
                    placeholder={t("Optional")}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <small className={styles.error}>
                      {displayError(errors.email)}
                    </small>
                  )}
                </label>
              </div>
            </section>

            <section className={styles.panel}>
              <header className={styles.panelHeader}>
                <span>{displayNumber("02")}</span>
                <div>
                  <small>{t("LOCATION")}</small>
                  <h2>{t("Where will the system be delivered?")}</h2>
                </div>
              </header>

              <div className={styles.fields}>
                <label>
                  <span>
                    {t("District / Area")} <b>*</b>
                  </span>
                  <input
                    type="text"
                    value={form.district}
                    onChange={(event) =>
                      updateField(
                        "district",
                        event.target.value
                      )
                    }
                    placeholder={t("e.g. Dhaka")}
                    autoComplete="address-level2"
                  />
                  {errors.district && (
                    <small className={styles.error}>
                      {displayError(errors.district)}
                    </small>
                  )}
                </label>

                <label className={styles.fullField}>
                  <span>
                    {t("Full Address")} <small>{t("(Optional)")}</small>
                  </span>
                  <textarea
                    value={form.address}
                    onChange={(event) =>
                      updateField(
                        "address",
                        event.target.value
                      )
                    }
                    placeholder={t("House, road, area")}
                    rows={3}
                    autoComplete="street-address"
                  />
                </label>
              </div>
            </section>

            <section className={styles.panel}>
              <header className={styles.panelHeader}>
                <span>{displayNumber("03")}</span>
                <div>
                  <small>{t("SERVICE PREFERENCE")}</small>
                  <h2>{t("How can Desh Solar help?")}</h2>
                </div>
              </header>

              <div className={styles.serviceGrid}>
                {(
                  [
                    {
                      value: "product-only",
                      title: "Product Only",
                      text: "I only need the selected products.",
                    },
                    {
                      value: "delivery",
                      title: "Product + Delivery",
                      text: "I need delivery to my location.",
                    },
                    {
                      value: "installation",
                      title:
                        "Delivery + Installation",
                      text: "I want delivery and professional installation support.",
                    },
                  ] as const
                ).map((option) => (
                  <label
                    className={`${styles.serviceCard} ${
                      form.service === option.value
                        ? styles.serviceActive
                        : ""
                    }`}
                    key={option.value}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={option.value}
                      checked={
                        form.service === option.value
                      }
                      onChange={() =>
                        updateField(
                          "service",
                          option.value
                        )
                      }
                    />
                    <strong>{t(option.title)}</strong>
                    <span>{t(option.text)}</span>
                  </label>
                ))}
              </div>

              <label className={styles.notes}>
                <span>{t("Additional Notes")}</span>
                <textarea
                  value={form.notes}
                  onChange={(event) =>
                    updateField(
                      "notes",
                      event.target.value
                    )
                  }
                  placeholder={t("Backup requirement, preferred installation time, site condition, or anything else we should know.")}
                  rows={4}
                />
              </label>
            </section>

          </form>

          <div className={styles.sideColumn}>
            <aside className={styles.summary}>
            <header>
              <small>{t("ORDER SUMMARY")}</small>
              <h2>
                {displayNumber(itemCount)}{" "}
                {itemCount === 1 ? t("item") : t("items")}
              </h2>
              <Link href="/cart">{t("Edit Cart →")}</Link>
            </header>

            <div className={styles.productList}>
              {items.map((item) => (
                <article
                  className={styles.product}
                  key={item.id}
                >
                  <Link
                    className={styles.productImage}
                    href={`/products/${item.id}`}
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={120}
                        height={90}
                      />
                    )}
                  </Link>

                  <div>
                    <small>{displayCategory(item.category)}</small>
                    <h3>{displayName(item.name)}</h3>
                    <span>
                      {t("Qty")} {displayNumber(item.qty)}
                    </span>
                  </div>

                  <strong>
                    {item.quoteOnly
                      ? t("Quote")
                      : displayMoney(
                          item.price * item.qty
                        )}
                  </strong>
                </article>
              ))}
            </div>

            <div className={styles.totalArea}>
              <div>
                <span>{t("Products")}</span>
                <strong>{displayNumber(itemCount)}</strong>
              </div>

              <div>
                <span>
                  {hasQuoteItems
                    ? t("Fixed-price subtotal")
                    : t("Subtotal")}
                </span>
                <strong>{displayMoney(subtotal)}</strong>
              </div>
            </div>

            {hasQuoteItems && (
              <div className={styles.quoteNotice}>
                {locale === "bn" ? "এক বা একাধিক পণ্যের চূড়ান্ত মূল্য জানতে হবে। উপরের উপমোটে সেই মূল্য অন্তর্ভুক্ত নয়।" : "One or more products require a final quotation. Those prices are not included in the subtotal shown above."}
              </div>
            )}

            <div className={styles.finalNotice}>
              <b>{t("No payment is taken on this page.")}</b>
              <p>
                {locale === "bn" ? "অর্ডার প্রক্রিয়ার আগে চূড়ান্ত মূল্য, স্টক, পরিবহন, ইনস্টলেশন ও সামঞ্জস্য নিশ্চিত করা হবে।" : "Final price, stock, transport, installation and system compatibility will be confirmed with you before order processing."}
              </p>
            </div>
          </aside>

            <section className={styles.confirmPanel}>
              <label className={styles.confirm}>
                <input
                  type="checkbox"
                  checked={form.agree}
                  onChange={(event) =>
                    updateField(
                      "agree",
                      event.target.checked
                    )
                  }
                />
                <span>
                  {locale === "bn" ? "আমি বুঝতে পারছি অনলাইনের মূল্য ও পণ্যের প্রাপ্যতা পরিবর্তন হতে পারে। অর্ডার অনুরোধের বিষয়ে যোগাযোগ এবং চূড়ান্ত বাণিজ্যিক ও প্রযুক্তিগত তথ্য নিশ্চিত করতে দেশ সোলার আমার দেওয়া যোগাযোগের তথ্য সংরক্ষণ ও ব্যবহার করতে পারবে—এতে আমি সম্মত।" : "I understand that online catalogue prices and product availability may change. I also agree that Desh Solar may store and use the contact details I provide to follow up about this order request and confirm the final commercial and technical details."}
                </span>
              </label>

              {errors.agree && (
                <small className={styles.error}>
                  {displayError(errors.agree)}
                </small>
              )}

              <button
                className={styles.submitButton}
                type="submit"
                form="checkoutForm"
                disabled={savingLead}
              >
                {savingLead
                  ? t("Saving Contact...")
                  : t("Confirm Order →")}
              </button>

              {leadSaveError && (
                <small className={styles.error}>
                  {displayError(leadSaveError)}
                </small>
              )}

              <p>
                {locale === "bn" ? "আপনার যোগাযোগের তথ্য শুধু এই অর্ডারের ফলো-আপে ব্যবহৃত হবে। নিশ্চিত করলে হোয়াটসঅ্যাপে অর্ডারের বিবরণ প্রস্তুত হবে। কার্ট স্বয়ংক্রিয়ভাবে খালি হবে না।" : "Your submitted contact details are used for this order follow-up. Confirming then opens WhatsApp with your checkout details prepared for Desh Solar. Your cart is not cleared automatically."}
              </p>

              {submitted && (
                <div
                  className={styles.sentNotice}
                  role="status"
                  aria-live="polite"
                >
                  <strong>{t("Contact information saved.")}</strong>

                  {whatsAppFallbackUrl ? (
                    <>
                      <span>
                        {locale === "bn" ? "হোয়াটসঅ্যাপ স্বয়ংক্রিয়ভাবে খোলেনি। প্রস্তুত অর্ডার বার্তাসহ এগিয়ে যেতে নিচের বোতাম ব্যবহার করুন।" : "Your browser did not open WhatsApp automatically. Use the button below to continue with your prepared order message."}
                      </span>

                      <a
                        className={styles.whatsappFallback}
                        href={whatsAppFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >{t("Open WhatsApp →")}</a>
                    </>
                  ) : (
                    <span>
                      {locale === "bn" ? "আপনার অর্ডার অনুরোধসহ হোয়াটসঅ্যাপ খোলা হয়েছে। বার্তাটি যাচাই করে পাঠান।" : "WhatsApp opened with your prepared order request. Review the message and tap Send to contact Desh Solar."}
                    </span>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
