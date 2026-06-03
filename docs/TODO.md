# Atelier Studio Strategy & Implementation Roadmap

This document outlines the high-priority technical and operational enhancements required to transition from field survey document to executable delivery.

## 🏗️ Priority Technical Roadmap

### 01. Advanced Asset Management

- [ ] **S3 Imaging Pipeline**: Enable direct multi-part S3 uploads for the `SiteVisitForm`.
  - Implementation: Integrate presigned URL generation for field-captured imagery.
  - Objective: Migrate from placeholder media refs to high-resolution physical site photos.
- [ ] **Spatial Document Binding**: Extend the current `measurements` array to support per-room document uploads.
  - Requirement: Allow surveyors to attach specific blueprints, electrical diagrams, or reference photos to individual room records (e.g., `measurements[0].documents`).
  - Goal: Ensure that technical architectural files are atomically linked to their spatial context.

### 02. Organization Configuration Engine

- [ ] **Corporate Standards Module**: Implement a new top-level navigation in the sidebar for "Organization Settings."
  - Feature: A centralized dashboard for managing:
    - **Agreement Templates**: Legal text for client contracts and execution scopes.
    - **Terms & Conditions**: Project-level standard operating procedures.
    - **Design Document Standards**: Configuration for automated PDF/Doc generation formats.
  - Logic: These settings will dynamically inject signatures and legal boilerplate into the "Quotation" and "Execution" modules.

## ✅ Completed Accomplishments

- [x] **Consolidated Room-Centric Data Model**: Unified physical measurements and project scope items into a single nested hierarchy across types, validations, and UI.
- [x] **High-Precision Multi-Unit Support**: Implemented metric-to-imperial real-time conversion and area mirroring for surveyor feedback.
- [x] **Automated Execution Transition**: Restored the project creation logic to correctly link converted consultations and generate baseline execution tasks from surveyor requirements.
