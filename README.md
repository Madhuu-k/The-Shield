# 🛡️ THE SHIELD
### Data Quality Assurance & Intelligent Data Cleaning Platform

**THE SHIELD** is a web-based data quality and cleaning platform designed to help users inspect datasets, identify data quality issues, perform controlled cleaning operations, and analyse their data through interactive visualisations.

Instead of silently modifying uploaded datasets, THE SHIELD gives users control over every cleaning operation.

---

## 🚀 Overview

Working with real-world datasets often means dealing with:

- Missing values
- Duplicate records
- Inconsistent text formatting
- Incorrect datatypes
- Invalid email addresses
- Numerical outliers
- Incomplete or poorly structured datasets

THE SHIELD addresses these challenges through an interactive interface backed by Python-based data processing and statistical analysis.

Users can upload datasets, inspect their quality, choose cleaning operations, analyse potential issues, and download the cleaned results.

---

## ✨ Features

### 📊 1. Dataset Dashboard
Get an overview of your uploaded dataset through an interactive dashboard.

- Total rows and columns
- Missing value statistics
- Duplicate record count
- File information
- Datatype distribution
- Missing value visualisations

### 🔍 2. Dataset Explorer
Explore your dataset before making modifications.

- Tabular data preview
- Column information
- Datatype identification
- Missing value highlighting
- Support for datasets without column headers through automatically generated temporary column names

### 🧹 3. Data Cleaning Workspace

Perform cleaning operations with user-controlled actions.

| Operation | Description |
|---|---|
| Fill Missing Values | Mean, Median, Mode or Custom Value |
| Remove Duplicates | Remove duplicate records |
| Remove Empty Rows | Remove completely empty rows |
| Remove Empty Columns | Remove completely empty columns |
| Rename Columns | Rename existing columns |
| Standardize Text | Apply consistent text formatting |
| Convert Datatypes | Convert columns to supported datatypes |
| Undo | Revert the previous cleaning operation |

### 📈 4. Advanced Data Analysis

THE SHIELD also provides specialised analytical capabilities.

**Invalid Email Analysis**
- Identify potentially invalid email formats.
- Calculate valid and invalid email counts.
- Identify missing email values.
- Inspect invalid records.

**Correlation Analysis**
- Pearson correlation.
- Spearman correlation.
- Pairwise numerical correlation matrix.
- Interactive correlation heatmap.

**Outlier Detection**
- Interquartile Range (IQR) method.
- Calculate Q1 and Q3.
- Determine lower and upper boundaries.
- Identify potential outliers.
- Display outlier counts and percentages.

### 📁 5. Dataset Export

- Download cleaned datasets.
- Preserve original file format where supported.
- Preserve headerless dataset structure.
- Export updated data after cleaning operations.

---

## 🖥️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API |
| Pandas | Dataset processing |
| NumPy | Numerical operations |
| React.js | Frontend development |
| Vite | Frontend tooling |
| Axios | API communication |
| Recharts / Charting library | Data visualisation |
| CSS | Interface styling |

---

## 🏗️ Architecture

```text
                 USER
                   |
                   ▼
            REACT FRONTEND
                   |
          Axios / REST API
                   |
                   ▼
              FASTAPI
                   |
          ┌────────┴────────┐
          │                 │
          ▼                 ▼
    DATA ANALYSIS      DATA CLEANING
          │                 │
          ▼                 ▼
      ANALYZERS          CLEANERS
          │                 │
          └────────┬────────┘
                   |
                   ▼
             PANDAS DATAFRAME
                   |
                   ▼
             CLEANED DATASET
                   |
                   ▼
                EXPORT
```

---

## 📂 Project Structure

```text
THE_SHIELD/
│
├── backend/
│   └── app/
│       ├── analyzers/
│       │   ├── datatype.py
│       │   ├── duplicates.py
│       │   ├── missing_values.py
│       │   ├── statistics.py
│       │   ├──
