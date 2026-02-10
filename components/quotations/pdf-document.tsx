'use client';

import React from 'react';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import { Quotation, QuoteSection, TemplateConfig } from '@/lib/types';

const styles = StyleSheet.create({
    page: {
        padding: 30,
        fontSize: 10,
        fontFamily: 'Helvetica',
        lineHeight: 1.5,
    },
    header: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#111',
        borderBottomStyle: 'solid',
        paddingBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    companyInfo: {
        flexDirection: 'column',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    meta: {
        flexDirection: 'column',
        alignItems: 'flex-end',
    },
    label: {
        fontSize: 8,
        color: '#666',
    },
    value: {
        fontSize: 10,
        marginBottom: 4,
    },
    section: {
        marginTop: 15,
        marginBottom: 5,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        backgroundColor: '#f6f6f6',
        padding: 5,
        marginBottom: 5,
    },
    row: {
        flexDirection: 'row',
        borderBottomWidth: 0.5,
        borderBottomColor: '#eee',
        borderBottomStyle: 'solid',
        paddingTop: 4,
        paddingBottom: 4,
    },
    headerRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        borderBottomStyle: 'solid',
        paddingBottom: 4,
        marginBottom: 4,
        fontWeight: 'bold',
        fontSize: 9,
    },
    colDesc: { width: '35%' },
    colDim: { width: '10%', textAlign: 'right' },
    colUnit: { width: '10%' },
    colQty: { width: '10%', textAlign: 'right' },
    colRate: { width: '12%', textAlign: 'right' },
    colTotal: { width: '13%', textAlign: 'right' },

    summary: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    summaryRow: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#000',
        paddingTop: 5,
        marginTop: 5,
        width: 200,
        justifyContent: 'space-between'
    },
    terms: {
        marginTop: 40,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#eee',
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 30,
        right: 30,
        textAlign: 'center',
        fontSize: 8,
        color: '#888',
    },
});

interface PdfDocumentProps {
    quotation: Quotation;
    config?: TemplateConfig;
}

export const QuotationPdfDocument = ({ quotation, config }: PdfDocumentProps) => (
    <Document>
        <Page size="A4" style={styles.page}>

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.companyInfo}>
                    <Text style={styles.title}>{config?.companyName || 'Interiors Co.'}</Text>
                    <Text>{config?.companyAddress}</Text>
                    <Text>{config?.companyEmail}</Text>
                    <Text>{config?.companyPhone}</Text>
                </View>
                <View style={styles.meta}>
                    <Text style={{ fontSize: 16, marginBottom: 10, fontWeight: 'bold' }}>QUOTATION</Text>
                    <Text style={styles.label}>Quotation #</Text>
                    <Text style={styles.value}>{quotation.id.slice(0, 8).toUpperCase()}</Text>
                    <Text style={styles.label}>Date</Text>
                    <Text style={styles.value}>{new Date(quotation.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.label}>Project ID</Text>
                    <Text style={styles.value}>{quotation.projectId.slice(0, 8)}</Text>
                </View>
            </View>

            <Text style={{ marginBottom: 10, fontSize: 12 }}>{config?.headerText}</Text>

            {/* Sections Loop */}
            {(quotation.sections && quotation.sections.length > 0) ? (
                quotation.sections.map((section, idx) => (
                    <View key={idx} style={styles.section}>
                        <Text style={styles.sectionTitle}>{section.name}</Text>

                        <View style={styles.headerRow}>
                            <Text style={styles.colDesc}>Item / Description</Text>
                            <Text style={styles.colDim}>L</Text>
                            <Text style={styles.colDim}>W</Text>
                            <Text style={{ ...styles.colUnit, textAlign: 'center' }}>Unit</Text>
                            <Text style={styles.colQty}>Qty</Text>
                            <Text style={styles.colRate}>Rate</Text>
                            <Text style={styles.colTotal}>Amount</Text>
                        </View>

                        {section.items.map((item, iIdx) => (
                            <View key={iIdx} style={styles.row}>
                                <View style={styles.colDesc}>
                                    <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                                    {item.description ? <Text style={{ fontSize: 8, color: '#555' }}>{item.description}</Text> : null}
                                </View>
                                <Text style={styles.colDim}>{item.length || '-'}</Text>
                                <Text style={styles.colDim}>{item.width || '-'}</Text>
                                <Text style={{ ...styles.colUnit, textAlign: 'center' }}>{item.unitType}</Text>
                                <Text style={styles.colQty}>{item.quantity}</Text>
                                <Text style={styles.colRate}>{item.unitPrice.toLocaleString()}</Text>
                                <Text style={styles.colTotal}>{item.total.toLocaleString()}</Text>
                            </View>
                        ))}
                    </View>
                ))
            ) : (
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>General Items</Text>
                    <View style={styles.headerRow}>
                        <Text style={{ width: '60%' }}>Description</Text>
                        <Text style={{ width: '10%', textAlign: 'right' }}>Qty</Text>
                        <Text style={{ width: '15%', textAlign: 'right' }}>Rate</Text>
                        <Text style={{ width: '15%', textAlign: 'right' }}>Amount</Text>
                    </View>
                    {/* @ts-ignore */}
                    {((quotation as any).lineItems || []).map((item, idx) => (
                        <View key={idx} style={styles.row}>
                            <Text style={{ width: '60%' }}>{item.description || item.name}</Text>
                            <Text style={{ width: '10%', textAlign: 'right' }}>{item.quantity}</Text>
                            <Text style={{ width: '15%', textAlign: 'right' }}>{item.unitPrice.toLocaleString()}</Text>
                            <Text style={{ width: '15%', textAlign: 'right' }}>{(item.quantity * item.unitPrice).toLocaleString()}</Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Summary */}
            <View style={styles.summary}>
                <View style={styles.summaryRow}>
                    <Text style={{ fontWeight: 'bold' }}>Grand Total:</Text>
                    <Text style={{ fontWeight: 'bold' }}>₹{quotation.totalAmount.toLocaleString()}</Text>
                </View>
            </View>

            {/* Terms */}
            <View style={styles.terms}>
                <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Terms & Conditions:</Text>
                <Text style={{ fontSize: 9, color: '#444' }}>{config?.termsConditions || 'Standard terms apply.'}</Text>
            </View>

            {/* Footer */}
            <Text style={styles.footer} fixed>{config?.footerText || 'Thank you for your business.'}</Text>
            <Text style={{ ...styles.footer, bottom: 20 }} render={({ pageNumber, totalPages }) => (
                `${pageNumber} / ${totalPages}`
            )} fixed />
        </Page>
    </Document>
);
