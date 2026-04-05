"use client";

import { Page, Text, View, Document, StyleSheet, Font, Image } from "@react-pdf/renderer";
import { Quotation, Project, QuotationLineItem } from "@/types";
import { getItemComputedTotal } from "@/lib/quotation-utils";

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

const styles = StyleSheet.create({
  page: {
    paddingVertical: 40,
    paddingHorizontal: 40,
    backgroundColor: "#FFFFFF",
    fontFamily: "Outfit",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 20,
    marginBottom: 10,
  },
  logoSection: {
    flexDirection: "column",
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
    marginTop: 20,
    gap: 2,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  contactLabel: {
    fontSize: 7,
    fontWeight: "bold",
    color: "#111827",
    textTransform: "uppercase",
    width: 65,
  },
  contactText: {
    fontSize: 7,
    color: "#111827",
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
  roomHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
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
    backgroundColor: "#f3f4f6",
    paddingHorizontal: 20,
    paddingVertical: 6,
    minWidth: 120,
    textAlign: "right",
  },
  footerSection: {
    marginTop: 60,
    alignItems: "center",
    gap: 4,
  },
  footerTop: {
    fontSize: 8,
    color: "#111827",
  },
  footerBottom: {
    fontSize: 9,
    fontFamily: "Newsreader",
    fontStyle: "italic",
    fontWeight: "bold",
    color: "#111827",
  },
});

export const QuotationDocument = ({
  quotation,
  project,
}: {
  quotation: Quotation;
  project: Project | null;
}) => {
  const groupedItems = quotation.lineItems.reduce(
    (acc, item) => {
      if (!acc[item.roomName]) acc[item.roomName] = [];
      acc[item.roomName].push(item);
      return acc;
    },
    {} as Record<string, QuotationLineItem[]>
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Image src="/company_logo.png" style={styles.logoImage} />
              <View>
                <View style={styles.titleContainer}>
                  <Text style={styles.titleReflect}>Reflect your</Text>
                  <Text style={styles.titleVibe}>Vibe</Text>
                </View>
                <Text style={styles.subtitle}>Your Space. Your Aura.</Text>
              </View>
            </View>

            <View style={styles.contactGrid}>
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>ADDRESS:</Text>
                <Text style={styles.contactText}>110, B. M. Banerjee Road. Kolkata - 700056</Text>
              </View>
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>WEBSITE:</Text>
                <Text style={styles.contactText}>reflectyourvibe.in</Text>
              </View>
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>EMAIL:</Text>
                <Text style={styles.contactText}>reflectyourvibe25@gmail.com</Text>
              </View>
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>CONTACT:</Text>
                <Text style={styles.contactText}>9330038609 / 9038939375</Text>
              </View>
              <View style={styles.contactItem}>
                <Text style={styles.contactLabel}>PREPARED BY:</Text>
                <Text style={styles.contactText}>Saradindu Mazumder</Text>
              </View>
            </View>
          </View>
          <View style={styles.docInfo}>
            <Text style={styles.badge}>QUOTATION</Text>
            <View style={styles.infoRow}>
              <Text style={styles.contactLabel}>DOCUMENT ID:</Text>
              <Text style={styles.contactText}>E-{quotation.id.slice(-6).toUpperCase()}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.contactLabel}>STANDARD DATE:</Text>
              <Text style={styles.contactText}>
                {new Date(quotation.createdAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={[styles.infoRow, { marginTop: 40 }]}>
              <Text style={styles.contactLabel}>TARGET ENTITY:</Text>
              <Text style={styles.contactText}>{project?.name || "N/A"}</Text>
            </View>
          </View>
        </View>

        {Object.entries(groupedItems).map(([room, items]) => (
          <View key={room} wrap={false}>
            <View style={styles.roomHeader}>
              <Text style={styles.roomTitle}>{room}</Text>
              <View style={styles.line} />
            </View>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.th, styles.colDesc]}>Specification Description</Text>
                <Text style={[styles.th, styles.colDim]}>Dimensions</Text>
                <Text style={[styles.th, styles.colQty]}>Qty</Text>
                <Text style={[styles.th, styles.colTotal]}>Unit Total</Text>
              </View>
              {items.map((item, idx) => (
                <View key={idx} style={styles.tableRow}>
                  <View style={styles.colDesc}>
                    <Text style={styles.tdTitle}>{item.item}</Text>
                    <Text style={styles.tdSub}>
                      Material Matrix • {item.material} • {item.details}
                    </Text>
                  </View>
                  <Text style={[styles.tdValue, styles.colDim, { marginTop: 2 }]}>
                    {item.size || "-"}
                  </Text>
                  <Text
                    style={[styles.tdValue, styles.colQty, { marginTop: 2, fontWeight: "bold" }]}
                  >
                    {item.quantity}
                  </Text>
                  <Text
                    style={[styles.tdValue, styles.colTotal, { marginTop: 2, fontWeight: "bold" }]}
                  >
                    ₹{getItemComputedTotal(item).toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { flex: 1, textAlign: "right", marginRight: 10 }]}>
                TOTAL
              </Text>
              <View style={[styles.totalAmountText, { flexDirection: "row", gap: 10 }]}>
                <Text>Rs.</Text>
                <Text style={{ flex: 1 }}>
                  {items
                    .reduce((sum, item) => sum + getItemComputedTotal(item), 0)
                    .toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                </Text>
              </View>
            </View>
          </View>
        ))}

        <View style={styles.summary}>
          <View style={styles.summaryBox}>
            <View style={[styles.summaryRow, { marginTop: 20 }]}>
              <Text style={[styles.totalLabel, { flex: 1, textAlign: "right", marginRight: 10 }]}>
                DISCOUNT (-)
              </Text>
              <View style={[styles.totalAmountText, { flexDirection: "row", gap: 10 }]}>
                <Text>Rs.</Text>
                <Text style={{ flex: 1 }}>
                  {quotation.discount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { flex: 1, textAlign: "right", marginRight: 10 }]}>
                GRAND TOTAL
              </Text>
              <View
                style={[
                  styles.totalAmountText,
                  { flexDirection: "row", gap: 10, backgroundColor: "#e5e7eb" },
                ]}
              >
                <Text>Rs.</Text>
                <Text style={{ flex: 1 }}>
                  {quotation.finalPrice.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.footerSection}>
          <Text style={styles.footerTop}>
            If you have any questions about this price quote, please contact
          </Text>
          <Text style={styles.footerBottom}>Thank You For Your Business!</Text>
        </View>
      </Page>
    </Document>
  );
};
