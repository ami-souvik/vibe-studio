'use client';

import React from 'react';
import { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';
import { Quotation, TemplateConfig } from '@/lib/types';

import path from 'path';

const getFontSrc = (fontFile: string) => {
    if (typeof window === 'undefined') {
        // Server-side
        return path.resolve(process.cwd(), 'public/fonts', fontFile);
    }
    // Client-side
    return `/fonts/${fontFile}`;
};

Font.register({
    family: 'Outfit',
    fonts: [
        { src: getFontSrc('Outfit-Regular.ttf'), fontWeight: 400 },
        { src: getFontSrc('Outfit-Bold.ttf'), fontWeight: 700 },
    ]
});

// Styles
const styles = StyleSheet.create({
    page: {
        fontFamily: 'Outfit',
        fontSize: 10,
        lineHeight: 1.4,
        color: '#333',
        paddingTop: 150, // Space for fixed header
        paddingBottom: 70, // Space for fixed footer
        paddingHorizontal: 40,
    },
    headerFixed: {
        position: 'absolute',
        top: 30,
        left: 40,
        right: 40,
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 40,
        right: 40,
        textAlign: 'center',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 10,
    },
    pageNumber: {
        position: 'absolute',
        fontSize: 10,
        bottom: -20, // relative to footer container
        left: 0,
        right: 0,
        textAlign: 'center',
        color: '#999',
    },
    headerRow: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 20,
        marginBottom: 10,
    },
    logoSection: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 4,
        marginBottom: 4
    },
    logo: {
        width: 40,
        height: 40,
        objectFit: 'contain',
    },
    orgDetails: {
        marginLeft: 10,
    },
    orgName: {
        fontSize: 20,
        marginBottom: 12,
        fontWeight: 'bold',
        color: '#000',
    },
    orgTagline: {
        fontSize: 12,
        color: '#000',
    },
    orgInfo: {
        fontSize: 10,
        marginBottom: 2,
        textTransform: 'uppercase',
    },
    title: {
        fontSize: 20,
        textAlign: 'right',
        color: '#1a1a1a',
        fontWeight: 'bold',
    },
    separator: {
        borderBottomWidth: 1,
        borderBottomColor: '#333'
    },
    infoSection: {
        marginTop: 8,
        gap: 2
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    label: {
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        width: 80,
    },
    value: {
        fontSize: 10,
        flex: 1,
        textTransform: 'uppercase',
    },
    labelRight: {
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'left',
        width: 60
    },
    valueRight: {
        fontSize: 10,
        width: 140,
        textAlign: 'right',
    },
    greeting: {
        marginTop: 20,
        fontSize: 10,
        lineHeight: 1.4
    },

    // Table
    familySection: {
        // marginTop: 15,
    },
    familyTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 6,
        marginTop: 10,
    },
    table: {
        width: '100%',
    },
    tableHeader: {
        flexDirection: 'row',
        borderTopWidth: 0.5,
        borderTopColor: '#333',
        borderBottomWidth: 0.5,
        borderBottomColor: '#333',
        backgroundColor: '#f9f9f9',
        paddingBottom: 3,
        alignItems: 'center',
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
        paddingBottom: 3,
    },
    th: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    td: {
        fontSize: 10,
    },

    // Totals
    summaryRow: {
        flexDirection: 'row',
        backgroundColor: '#f9f9f9',
        marginTop: 0,
    },
    grandTotal: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'right',
        marginTop: 30,
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: '#333',
    }
});

interface PdfDocumentProps {
    quotation: Quotation;
    config?: TemplateConfig;
}

export const QuotationPdfDocument = ({ quotation, config }: PdfDocumentProps) => {
    // Data Preparation with safety guards
    const customerName = "Customer";
    const createdDate = quotation?.createdAt ? new Date(quotation.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    const families = quotation?.sections || [];
    const totalAmount = parseFloat(quotation?.totalAmount?.toString() || "0").toFixed(2);

    const orgName = config?.companyName || "Vibe Studio";
    const orgTagline = config?.companyTagline || "";
    const orgLogo = (config?.companyLogoUrl && config.companyLogoUrl.startsWith('http')) ? config.companyLogoUrl : "https://placehold.co/100x100.png?text=VS";
    const orgContact = config?.companyPhone || "";
    const orgEmail = config?.companyEmail || "";
    const orgAddress = config?.companyAddress || "";

    const displayId = quotation?.id?.slice(0, 8).toUpperCase() || 'NEW';

    return (
        <Document title={`Quotation - ${displayId}`}>
            <Page size="A4" style={styles.page}>
                {/* Header */}
                {/* Fixed Header */}
                <View fixed style={styles.headerFixed}>
                    <View style={styles.headerRow}>
                        <View style={styles.logoSection}>
                            {orgLogo && <Image src={orgLogo} style={styles.logo} />}
                            <View style={styles.orgDetails}>
                                <Text style={styles.orgName}>{orgName}</Text>
                                <Text style={styles.orgTagline}>{orgTagline}</Text>
                            </View>
                        </View>
                        <Text style={styles.title}>QUOTATION</Text>
                    </View>
                    <View style={styles.headerRow}>
                        <View style={{ width: '45%' }}>
                            <View style={styles.infoRow}>
                                <Text style={styles.labelRight}>CONTACT</Text>
                                <Text style={styles.valueRight}>{orgContact}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.labelRight}>EMAIL</Text>
                                <Text style={styles.valueRight}>{orgEmail}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.labelRight}>ADDRESS</Text>
                                <Text style={styles.valueRight}>{orgAddress}</Text>
                            </View>
                        </View>
                        <View style={{ width: '45%' }}>
                            <View style={styles.infoRow}>
                                <Text style={styles.labelRight}>DATE</Text>
                                <Text style={styles.valueRight}>{createdDate}</Text>
                            </View>
                            <View style={styles.infoRow}>
                                <Text style={styles.labelRight}>QUOTE ID</Text>
                                <Text style={styles.valueRight}>{displayId}</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles.separator} />
                </View>

                {/* Info Section (Customer Details) */}
                <View style={styles.infoSection}>
                    <Text style={{ fontSize: 10, fontWeight: 'bold' }}>CUSTOMER DETAILS:</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>NAME</Text>
                        <Text style={styles.value}>{customerName}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>PROJECT ID</Text>
                        <Text style={styles.value}>{quotation.projectId}</Text>
                    </View>
                </View>

                <Text style={styles.greeting}>
                    Dear Sir/Ma'am, Thank you for your interest in our services. Please find our formal quotation below:
                </Text>

                {/* Families and Items */}
                {families.map((family, fIndex) => {
                    const familyName = family.name || 'Section';

                    // Helper for column styles to match reference logic
                    const getColStyle = (width: string, align: any = 'left', flexGrow: number = 1) => ({
                        textAlign: align,
                        flexBasis: width,
                        flexGrow: flexGrow,
                        paddingHorizontal: 2,
                    });

                    return (
                        <View key={fIndex} break={false} style={styles.familySection}>
                            <Text style={styles.familyTitle}>{familyName}</Text>

                            <View style={styles.table}>
                                {/* Header */}
                                <View style={styles.tableHeader}>
                                    <Text style={[styles.th, getColStyle('35%', 'left', 2)]}>DESCRIPTION</Text>
                                    <Text style={[styles.th, getColStyle('12%', 'right')]}>QTY</Text>
                                    <Text style={[styles.th, getColStyle('12%', 'center')]}>UNIT</Text>
                                    <Text style={[styles.th, getColStyle('15%', 'right')]}>PRICE</Text>
                                    <Text style={[styles.th, getColStyle('20%', 'right')]}>TOTAL</Text>
                                </View>

                                {/* Rows */}
                                {family.items?.map((item, iIndex) => (
                                    <View key={iIndex} style={styles.tableRow}>
                                        <Text style={[styles.td, getColStyle('35%', 'left', 2)]}>{item.name}</Text>
                                        <Text style={[styles.td, getColStyle('12%', 'right')]}>{item.quantity}</Text>
                                        <Text style={[styles.td, getColStyle('12%', 'center')]}>{item.unitType}</Text>
                                        <Text style={[styles.td, getColStyle('15%', 'right')]}>Rs. {(quotation.type === 'VENDOR' ? (item.vendorPrice || 0) : item.unitPrice).toFixed(2)}</Text>
                                        <Text style={[styles.td, getColStyle('20%', 'right')]}>Rs. {item.total.toFixed(2)}</Text>
                                    </View>
                                ))}

                                {/* Subtotal */}
                                <View style={{ borderTopWidth: 0.5, borderTopColor: '#333' }}>
                                    <View style={styles.summaryRow}>
                                        <View style={{ flex: 1 }}></View>
                                        <Text style={{ width: '30%', textAlign: 'right', fontWeight: 'bold', paddingRight: 4 }}>SECTION TOTAL</Text>
                                        <Text style={{ width: '20%', textAlign: 'right', paddingRight: 2 }}>Rs. {family.sectionTotal.toFixed(2)}</Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    );
                })}

                <Text style={styles.grandTotal}>
                    GRAND TOTAL: Rs. {totalAmount}
                </Text>

                {/* Terms and Conditions */}
                {config?.termsConditions && (
                    <View style={{ marginTop: 20, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#eee' }}>
                        <Text style={{ fontSize: 10, fontWeight: 'bold', marginBottom: 4 }}>Terms & Conditions:</Text>
                        <Text style={{ fontSize: 9 }}>{config.termsConditions}</Text>
                    </View>
                )}

                <View fixed style={styles.footer}>
                    <Text>{config?.footerText || "If you have any questions about this price quote, please reach out to us"}</Text>
                    <Text style={{ fontWeight: 'bold', marginTop: 4 }}>Thank You For Your Business!</Text>
                    {/* Page Numbers */}
                    <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
                        `${pageNumber} / ${totalPages}`
                    )} fixed />
                </View>
            </Page>
        </Document>
    );
};
