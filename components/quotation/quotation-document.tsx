"use client";

import { Page, Text, View, Document, StyleSheet, Font, Image } from "@react-pdf/renderer";
import { Quotation, Project, QuotationLineItem, Lead, SiteVisitDraft } from "@/types";
import { getClientComputedTotal, getVendorComputedTotal } from "@/lib/quotation-utils";

// Register fonts
Font.register({
  family: "Outfit",
  fonts: [
    { src: "/fonts/Outfit-Regular.ttf", fontWeight: "normal" },
    { src: "/fonts/Outfit-Bold.ttf", fontWeight: "bold" },
  ],
});

Font.register({
  family: "Newsreader",
  fonts: [
    { src: "/fonts/Newsreader_14pt-Regular.ttf", fontWeight: "normal", fontStyle: "normal" },
    { src: "/fonts/Newsreader_14pt-MediumItalic.ttf", fontWeight: "normal", fontStyle: "italic" },
  ],
});

const formatDocDate = (dateStr: string | Date) => {
  const date = new Date(dateStr);
  const day = date.getDate();
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = months[date.getMonth()];
  const year = date.getFullYear().toString().slice(-2);
  return `${day}-${month}-${year}`;
};

const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 40,
    paddingBottom: 60,
    backgroundColor: "#FFFFFF",
    fontFamily: "Outfit",
  },
  section: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoImage: {
    width: 45,
    height: 45,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  titleReflect: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#111827",
    letterSpacing: -1,
  },
  titleVibe: {
    fontSize: 18,
    fontFamily: "Newsreader",
    fontStyle: "italic",
    color: "#111827",
    marginLeft: 2,
  },
  subtitle: {
    fontSize: 7,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#2e4a85",
    marginTop: 2,
    fontWeight: "bold",
  },
  contactGrid: {
    minWidth: 160,
    gap: 2,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  contactLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "uppercase",
    width: 80,
  },
  contactText: {
    fontSize: 9,
    color: "#111827",
    wordBreak: "break-all",
  },
  docInfo: {
    textAlign: "right",
    alignItems: "flex-end",
  },
  badge: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#7e90bc",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 15,
  },
  customerBanner: {
    backgroundColor: "#7e90bc",
    paddingVertical: 3,
    paddingHorizontal: 10,
    marginTop: 20,
    marginBottom: 8,
  },
  customerHeaderText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  roomHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  roomHeaderBar: {
    backgroundColor: "#2e4a85",
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginTop: 30,
    alignItems: "center",
  },
  roomTitle: {
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 5,
    color: "#111827",
    marginRight: 20,
  },
  line: {
    flex: 1,
    height: 0.5,
    backgroundColor: "#E2E8F0",
  },
  table: {
    width: "100%",
    marginTop: 0,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#F1F5F9",
    paddingVertical: 12,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    borderBottomWidth: 0.2,
    borderBottomColor: "#E2E8F0",
  },
  tableRowEven: {
    backgroundColor: "#f9fafb",
  },
  colDesc: { flex: 3, paddingLeft: 10 },
  colDim: { flex: 1.5, textAlign: "center" },
  colDetails: { flex: 1.5, textAlign: "center" },
  colQty: { flex: 0.6, textAlign: "center" },
  colTotal: { flex: 1.2, textAlign: "right", paddingRight: 10 },
  th: {
    fontSize: 8,
    textTransform: "uppercase",
    color: "#94A3B8",
    fontWeight: "bold",
    letterSpacing: 1,
  },
  tdTitle: {
    fontSize: 9,
    fontWeight: "normal",
    color: "#111827",
    letterSpacing: -0.2,
  },
  tdSub: {
    fontSize: 8,
    color: "#94A3B8",
    marginTop: 5,
    textTransform: "uppercase",
    fontWeight: "normal",
    letterSpacing: 1,
  },
  tdValue: {
    fontSize: 9,
    color: "#111827",
  },
  summary: {
    marginTop: 20,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  summaryBox: {
    width: 250,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "uppercase",
  },
  totalAmountText: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "right",
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  footerSection: {
    marginTop: 60,
    alignItems: "center",
    gap: 4,
  },
  footerBottom: {
    fontSize: 8,
    color: "#111827",
    textAlign: "center",
  },
  footerTop: {
    fontSize: 9,
    fontFamily: "Newsreader",
    fontStyle: "italic",
    fontWeight: "bold",
    color: "#111827",
  },
  fixedFooter: {
    position: "absolute",
    bottom: 20,
    left: 40,
    right: 40,
    borderTopWidth: 0.5,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fixedFooterLeft: {
    fontSize: 8,
    fontFamily: "Newsreader",
    fontStyle: "italic",
    color: "#374151",
  },
  fixedFooterRight: {
    fontSize: 7,
    color: "#9CA3AF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  closingSection: {
    marginTop: 60,
    alignItems: "center",
    gap: 6,
  },
  closingTop: {
    fontSize: 11,
    fontFamily: "Newsreader",
    fontStyle: "italic",
    color: "#111827",
    textAlign: "center",
  },
  closingBottom: {
    fontSize: 9,
    color: "#6B7280",
    textAlign: "center",
  },
  materialDetailsSection: {
    marginTop: 30,
    borderTopWidth: 0.5,
    borderTopColor: "#E2E8F0",
    paddingTop: 15,
  },
  materialDetailsTitle: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#2e4a85",
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 8,
  },
  materialDetailsText: {
    fontSize: 9,
    color: "#4B5563",
    lineHeight: 1.5,
    marginBottom: 3,
  },
});

const PageFooter = () => (
  <View style={styles.fixedFooter} fixed>
    <Text style={styles.fixedFooterLeft}>Thoughtfully designed. Expertly executed.</Text>
    <Text style={styles.fixedFooterRight}>Thank You For Your Business!</Text>
  </View>
);

const LogoHeader = () => (
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 20,
      paddingBottom: 12,
      borderBottomWidth: 0.5,
      borderBottomColor: "#E2E8F0",
    }}
  >
    {/* eslint-disable-next-line jsx-a11y/alt-text */}
    <Image src="/company_logo.png" style={styles.logoImage} />
    <View>
      <View style={styles.titleContainer}>
        <Text style={styles.titleReflect}>Reflect your</Text>
        <Text style={styles.titleVibe}>Vibe</Text>
      </View>
      <Text style={styles.subtitle}>Your Space. Your Aura.</Text>
    </View>
  </View>
);

export const QuotationDocument = ({
  quotation,
  project,
  lead,
  siteVisit,
  viewType = "CLIENT",
  orgConfig,
  preparedBy,
}: {
  quotation: Quotation;
  project: Project | null;
  lead: Lead | null;
  siteVisit: SiteVisitDraft | null;
  viewType?: "CLIENT" | "VENDOR";
  orgConfig?: {
    termsConditions?: string;
    agreementText?: string;
    companyName?: string;
    companyAddress?: string;
    companyPhone?: string;
    companyEmail?: string;
  } | null;
  preparedBy?: string;
}) => {
  const clientName = lead?.name || project?.name || "N/A";
  const namePart = (lead?.name || project?.name || "C-").slice(0, 2).toUpperCase();
  const phonePart = (lead?.phone || "0000").slice(-4);

  const calculateTotal = (item: QuotationLineItem) =>
    viewType === "CLIENT" ? getClientComputedTotal(item) : getVendorComputedTotal(item);

  const groupedItems = quotation.lineItems.reduce(
    (acc, item) => {
      if (!acc[item.roomName]) acc[item.roomName] = [];
      acc[item.roomName].push(item);
      return acc;
    },
    {} as Record<string, QuotationLineItem[]>
  );

  const subtotal = quotation.lineItems.reduce((sum, item) => sum + calculateTotal(item), 0);
  const displayDiscount = viewType === "CLIENT" ? quotation.discount : 0;
  const displayFinalPrice = Math.max(0, subtotal - displayDiscount);

  const hasMaterialDetails = !!(quotation.materialDetails && quotation.materialDetails.length > 0);
  const hasWarrantyDetails = !!(quotation.warrantyDetails && quotation.warrantyDetails.length > 0);
  const hasTermsConditions = !!orgConfig?.termsConditions;
  const hasServiceAgreement = !!orgConfig?.agreementText;
  const hasAdditionalDetails =
    hasMaterialDetails || hasWarrantyDetails || hasTermsConditions || hasServiceAgreement;

  return (
    <Document>
      {/* Front Page / Summary Page */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <View style={styles.logoContainer}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src="/company_logo.png" style={styles.logoImage} />
            <View>
              <View style={styles.titleContainer}>
                <Text style={styles.titleReflect}>Reflect your</Text>
                <Text style={styles.titleVibe}>Vibe</Text>
              </View>
              <Text style={styles.subtitle}>Your Space. Your Aura.</Text>
            </View>
          </View>
          <Text style={styles.badge}>QUOTATION</Text>
        </View>
        <View style={styles.section}>
          <View style={styles.contactGrid}>
            {(orgConfig?.companyAddress || orgConfig?.companyName) && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>ADDRESS:</Text>
                <Text style={styles.contactText}>
                  {orgConfig?.companyAddress || orgConfig?.companyName || "N/A"}
                </Text>
              </View>
            )}
            {orgConfig?.companyEmail && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>EMAIL:</Text>
                <Text style={styles.contactText}>{orgConfig?.companyEmail}</Text>
              </View>
            )}
            {orgConfig?.companyPhone && (
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>CONTACT:</Text>
                <Text style={styles.contactText}>{orgConfig?.companyPhone}</Text>
              </View>
            )}
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>PREPARED BY:</Text>
              <Text style={styles.contactText}>{preparedBy || "N/A"}</Text>
            </View>
          </View>
          <View style={styles.contactGrid}>
            {viewType === "VENDOR" && (
              <Text
                style={[
                  styles.contactLabel,
                  { color: "#475569", marginBottom: 5, textAlign: "right" },
                ]}
              >
                (VENDOR/CONTRACTOR COPY)
              </Text>
            )}
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>DOCUMENT ID:</Text>
              <Text style={styles.contactText}>E-{quotation.id.slice(-6).toUpperCase()}</Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>CUSTOMER ID:</Text>
              <Text style={styles.contactText}>
                {namePart}
                {phonePart}
              </Text>
            </View>
            <View style={styles.contactItem}>
              <Text style={styles.contactLabel}>VALID UNTIL:</Text>
              <Text style={styles.contactText}>{formatDocDate(quotation.validUntil)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.customerBanner}>
          <Text style={styles.customerHeaderText}>CUSTOMER DETAILS</Text>
        </View>

        <View style={[styles.contactGrid, { marginBottom: 12 }]}>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Name:</Text>
            <Text style={styles.contactText}>{clientName}</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Address:</Text>
            <Text style={styles.contactText}>
              {siteVisit?.propertyInfo?.location || lead?.location || ""}
            </Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Contact:</Text>
            <Text style={styles.contactText}>{lead?.phone || ""}</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactLabel}>Email:</Text>
            <Text style={styles.contactText}>{lead?.email || ""}</Text>
          </View>
        </View>

        <View style={{ marginTop: 12 }}>
          <View style={styles.roomHeader}>
            <Text style={styles.roomTitle}>ESTIMATION SUMMARY</Text>
            <View style={styles.line} />
          </View>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.th, styles.colDesc]}>Room</Text>
              <Text style={[styles.th, styles.colTotal]}>Sub Total (Rs.)</Text>
            </View>
            {Object.entries(groupedItems).map(([room, items]) => (
              <View key={room} style={styles.tableRow}>
                <View style={styles.colDesc}>
                  <Text style={styles.tdTitle}>{room}</Text>
                </View>
                <Text
                  style={[styles.tdValue, styles.colTotal, { marginTop: 2, fontWeight: "bold" }]}
                >
                  {items
                    .reduce((sum, item) => sum + calculateTotal(item), 0)
                    .toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={[
              styles.summaryRow,
              { marginTop: 12, paddingTop: 8, borderTopColor: "#E2E8F0", borderTop: 0.5 },
            ]}
          >
            <Text style={[styles.totalLabel, { flex: 1, fontSize: 9, color: "#6B7280" }]}>
              SUBTOTAL
            </Text>
            <Text style={[styles.totalAmountText, { flex: 1, fontSize: 10, color: "#6B7280" }]}>
              {subtotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>

          {displayDiscount > 0 && (
            <View style={[styles.summaryRow, { paddingTop: 4 }]}>
              <Text style={[styles.totalLabel, { flex: 1, fontSize: 9, color: "#DC2626" }]}>
                DISCOUNT (-)
              </Text>
              <Text style={[styles.totalAmountText, { flex: 1, fontSize: 10, color: "#DC2626" }]}>
                {displayDiscount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.summaryRow,
              { marginTop: 8, borderTop: 1, paddingTop: 10, borderTopColor: "#111827" },
            ]}
          >
            <Text style={[styles.totalLabel, { flex: 1, fontSize: 12 }]}>GRAND TOTAL</Text>
            <Text style={[styles.totalAmountText, { flex: 1, fontSize: 14 }]}>
              {displayFinalPrice.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Text>
          </View>
        </View>

        <PageFooter />
      </Page>

      {/* Itemized Pages */}
      <Page size="A4" style={styles.page}>
        <LogoHeader />
        {Object.entries(groupedItems).map(([room, items]) => (
          <View key={room} wrap={false} style={{ marginBottom: 30 }}>
            <View style={styles.roomHeader}>
              <Text style={styles.roomTitle}>{room}</Text>
              <View style={styles.line} />
            </View>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, styles.colDesc]}>Specification Description</Text>
                <Text style={[styles.th, styles.colDim]}>Dimensions</Text>
                <Text style={[styles.th, styles.colQty]}>Qty</Text>
                <Text style={[styles.th, styles.colTotal]}>Unit Total (Rs.)</Text>
              </View>
              {items.map((item, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <View style={styles.colDesc}>
                    <Text style={styles.tdTitle}>{item.item}</Text>
                    {item.material && <Text style={styles.tdSub}>{item.material}</Text>}
                  </View>
                  <Text style={[styles.tdValue, styles.colDim, { marginTop: 2 }]}>
                    {item.size || ""}
                  </Text>
                  <Text
                    style={[styles.tdValue, styles.colQty, { marginTop: 2, fontWeight: "bold" }]}
                  >
                    {item.quantity}
                  </Text>
                  <Text
                    style={[styles.tdValue, styles.colTotal, { marginTop: 2, fontWeight: "bold" }]}
                  >
                    {calculateTotal(item).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </Text>
                </View>
              ))}
            </View>
            <View
              style={{
                flexDirection: "row",
                paddingVertical: 6,
                marginTop: 2,
              }}
            >
              <Text
                style={[
                  styles.totalLabel,
                  { flex: 3 + 1.5 + 0.6, textAlign: "right", paddingRight: 8 },
                ]}
              >
                TOTAL
              </Text>
              <Text
                style={[
                  styles.totalLabel,
                  { flex: 1.2, textAlign: "right", paddingRight: 10, fontSize: 10 },
                ]}
              >
                Rs.{" "}
                {items
                  .reduce((sum, item) => sum + calculateTotal(item), 0)
                  .toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
              </Text>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <View style={[styles.summaryBox, { width: 300 }]}>
            {viewType === "CLIENT" && displayDiscount > 0 && (
              <View style={[styles.summaryRow, { marginTop: 20 }]}>
                <Text style={[styles.totalLabel, { flex: 1, fontSize: 9 }]}>DISCOUNT (-)</Text>
                <Text style={[styles.totalAmountText, { flex: 1, fontSize: 10 }]}>
                  Rs.{" "}
                  {displayDiscount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            )}
            <View
              style={[
                styles.summaryRow,
                { borderTopWidth: 1, borderTopColor: "#111827", marginTop: 4, paddingTop: 8 },
              ]}
            >
              <Text style={[styles.totalLabel, { flex: 1, fontSize: 12 }]}>GRAND TOTAL</Text>
              <Text style={[styles.totalAmountText, { flex: 1, fontSize: 14 }]}>
                Rs.{" "}
                {displayFinalPrice.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>
        </View>

        {!hasAdditionalDetails && (
          <>
            <View style={{ flex: 1 }} />
            <View style={styles.closingSection}>
              <Text style={styles.closingTop}>
                Thank you for trusting {orgConfig?.companyName || "Atelier"} with your space.
              </Text>
              <Text style={styles.closingBottom}>
                Let&apos;s create a space that truly feels like you.
              </Text>
            </View>
          </>
        )}
        <PageFooter />
      </Page>

      {hasAdditionalDetails && (
        <Page size="A4" style={styles.page}>
          <LogoHeader />
          {/* Material Details Table */}
          {hasMaterialDetails && (
            <>
              <View style={[styles.roomHeader, { marginBottom: 30 }]}>
                <Text style={styles.roomTitle}>STANDARD SPECIFICATIONS & WARRANTY</Text>
                <View style={styles.line} />
              </View>
              <View wrap={false} style={{ marginBottom: 30 }}>
                <View style={[styles.roomHeader, { marginBottom: 15 }]}>
                  <Text style={[styles.roomTitle, { fontSize: 10, letterSpacing: 1 }]}>
                    MATERIAL DETAILS
                  </Text>
                </View>
                <View style={styles.table}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.th, { flex: 1 }]}>Sl.</Text>
                    <Text style={[styles.th, { flex: 4 }]}>Material</Text>
                    <Text style={[styles.th, { flex: 3 }]}>Quality</Text>
                    <Text style={[styles.th, { flex: 2.5 }]}>Company</Text>
                  </View>
                  {quotation.materialDetails?.map((row, i) => (
                    <View key={i} style={styles.tableRow}>
                      <Text style={[styles.tdValue, { flex: 1, marginTop: 2, fontWeight: "bold" }]}>
                        {i + 1}
                      </Text>
                      <View style={{ flex: 4 }}>
                        <Text style={styles.tdTitle}>{row.material}</Text>
                      </View>
                      <Text style={[styles.tdValue, { flex: 3, marginTop: 2 }]}>{row.quality}</Text>
                      <Text style={[styles.tdValue, { flex: 2.5, marginTop: 2 }]}>
                        {row.company}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* Warranty Details Table */}
          {hasWarrantyDetails && (
            <View wrap={false} style={{ marginBottom: 30 }}>
              <View style={[styles.roomHeader, { marginBottom: 15 }]}>
                <Text style={[styles.roomTitle, { fontSize: 10, letterSpacing: 1 }]}>
                  WARRANTY DETAILS
                </Text>
              </View>
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.th, { flex: 1 }]}>Sl.</Text>
                  <Text style={[styles.th, { flex: 4 }]}>Material</Text>
                  <Text style={[styles.th, { flex: 3 }]}>Warranty Period</Text>
                  <Text style={[styles.th, { flex: 2.5 }]}>Condition</Text>
                </View>
                {quotation.warrantyDetails?.map((row, i) => (
                  <View key={i} style={styles.tableRow}>
                    <Text style={[styles.tdValue, { flex: 1, marginTop: 2, fontWeight: "bold" }]}>
                      {i + 1}
                    </Text>
                    <View style={{ flex: 4 }}>
                      <Text style={styles.tdTitle}>{row.material}</Text>
                    </View>
                    <Text style={[styles.tdValue, { flex: 3, marginTop: 2 }]}>
                      {row.warrantyPeriod}
                    </Text>
                    <Text style={[styles.tdValue, { flex: 2.5, marginTop: 2 }]}>
                      {row.condition}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Terms and Conditions */}
          {orgConfig?.termsConditions && (
            <View wrap={false} style={{ marginBottom: 30 }}>
              <View style={[styles.roomHeader, { marginBottom: 15 }]}>
                <Text style={[styles.roomTitle, { fontSize: 10, letterSpacing: 1 }]}>
                  TERMS & CONDITIONS
                </Text>
              </View>
              <View
                style={{
                  padding: 15,
                  backgroundColor: "#f9fafb",
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <Text style={{ fontSize: 9, color: "#4B5563", lineHeight: 1.6 }}>
                  {orgConfig.termsConditions}
                </Text>
              </View>
            </View>
          )}

          {/* Service Agreement */}
          {orgConfig?.agreementText && (
            <View wrap={false} style={{ marginBottom: 30 }}>
              <View style={[styles.roomHeader, { marginBottom: 15 }]}>
                <Text style={[styles.roomTitle, { fontSize: 10, letterSpacing: 1 }]}>
                  SERVICE AGREEMENT
                </Text>
              </View>
              <View
                style={{
                  padding: 15,
                  backgroundColor: "#f9fafb",
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: "#E2E8F0",
                }}
              >
                <Text style={{ fontSize: 9, color: "#4B5563", lineHeight: 1.6 }}>
                  {orgConfig.agreementText}
                </Text>
              </View>
            </View>
          )}

          <View style={{ flex: 1 }} />
          <View style={styles.closingSection}>
            <Text style={styles.closingTop}>
              Thank you for trusting {orgConfig?.companyName || "Atelier"} with your space.
            </Text>
            <Text style={styles.closingBottom}>
              Let&apos;s create a space that truly feels like you.
            </Text>
          </View>
          <PageFooter />
        </Page>
      )}
    </Document>
  );
};
