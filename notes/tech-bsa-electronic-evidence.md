---
title: BSA electronic evidence
order: 210
pinned: false
color: teal
hidden: true
parent: police-tech-notes
description: The Section 63 certificate and hash values, in practice.
---

**In one line:** Under the Bharatiya Sakshya Adhiniyam (BSA), an electronic record can be proved in court with a certificate in the set format. Getting it right at seizure time saves the case later.

## The basics
* Electronic records (phone data, CCTV footage, emails, chats) are evidence if shown to be authentic.
* A certificate in the format in the Act's Schedule goes with the record. It has a part filled by the person in charge of the device and a part filled by an expert. [VERIFY SECTION: BSA 63 and Schedule]
* A **hash value** (for example SHA-256) is a digital fingerprint of the file. If the file changes even slightly, the hash changes. Record it at seizure.

## Step by step at seizure
1. Note the device: make, model, serial number, IMEI, condition.
2. Record the seizure on video. See [e-Sakshya](/tech-e-sakshya).
3. Copy data using a forensic tool where possible, and note the hash value of the copy.
4. Write the hash value in the seizure memo.
5. Seal the device. Keep a chain of custody record for every handover.
6. Get the certificate signed by the right persons.

## Common mistakes
* Forwarding a CCTV clip on WhatsApp instead of seizing the original.
* No hash value, or hash noted only later.
* Certificate signed by someone who did not control the device.

## Before you rely on this
* Check the current format of the certificate and any Punjab orders with your prosecution branch.
