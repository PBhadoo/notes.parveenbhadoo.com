---
title: CCTNS explained
order: 201
pinned: false
color: teal
hidden: true
parent: police-tech-notes
description: What CCTNS is, its main parts and how a case moves through it.
---

**In one line:** CCTNS (Crime and Criminal Tracking Network and Systems) is the national software and network that every police station uses to record crime work, from the first complaint to the charge-sheet.

## Who runs it
* **Ministry of Home Affairs (MHA)** funds and oversees it.
* **NCRB** (National Crime Records Bureau) builds the core software and keeps the national database.
* **Each state** (in Punjab, the SCRB and district DCRBs) runs the state data centre, the network to police stations and training.

## Where it stands (December 2026)
* About **17,000 police stations** across India are on one platform ([ThePrint/PTI, 31 Mar 2026](https://theprint.in/india/cctns-2-0-to-be-ai-powered-crime-prediction-criminal-profiling-tools-to-be-part-of-software-mha/2893265)).
* It digitises police work from FIR to charge-sheet and sends deadline alerts to the investigating officer under the new laws ([PIB, 7 Aug 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2295880)).
* FIRs and charge-sheets flow from CCTNS to courts, jails, prosecution and forensic labs through **ICJS**. See [ICJS](/tech-icjs).

## How a case moves through it
1. Complaint or information is entered, including e-FIR and Zero FIR where allowed.
2. FIR is registered and sent electronically to the court.
3. Investigation entries: case diary, arrest, seizure, crime details form.
4. Final report or charge-sheet is filed and sent onward.
5. Data syncs to the state data centre, then to the national data centre.

## Main parts you will meet
* **Core Application Software (CAS):** the screens for registration, investigation, prosecution and search.
* **Citizen services:** online complaint, FIR copy, verification requests, through the state citizen portal.
* **Search:** look up persons, vehicles and property across states.
* **Reports:** monthly crime reports and dashboards for officers.

## What it means for you
* Data you enter late or wrong is what seniors, courts and NCRB see. The state is ranked monthly on this. See [CCTNS Pragati dashboard](/tech-cctns-pragati).
* Keep legacy (old paper) records migrated and keep entries in key forms complete.

**Still to check:** exact module names and screens in Punjab's current version. Ask your DCRB.

## Sources
* [ThePrint/PTI, 31 Mar 2026](https://theprint.in/india/cctns-2-0-to-be-ai-powered-crime-prediction-criminal-profiling-tools-to-be-part-of-software-mha/2893265)
* [PIB, 7 Aug 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2295880)
* [ThePrint/PTI, 1 Mar 2026](https://theprint.in/india/delhi-police-tops-cctns-rankings-retains-first-position-on-pragati-dashboard/2867265)
