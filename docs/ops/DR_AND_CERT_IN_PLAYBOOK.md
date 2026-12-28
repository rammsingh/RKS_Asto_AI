# Disaster Recovery & CERT-In 6-Hour Playbook (v3.0)

- **RPO / RTO Targets (Operational):** `RPO <= 15–60 min`, `RTO <= 60 min`.
- **Backups:** Daily encrypted `pg_dump -Fc` uploaded to Mumbai object storage (E2E Networks / S3-compatible). Test restore into temp DB monthly.
- **Log Retention:** Rolling **180 days** (CERT-In ICT logs in Indian jurisdiction) and **365 days** (DPDP Rule 8(3) order/audit logs).
- **Dual Incident Timers:**
  - **T + 6 Hours:** Mandatory preliminary cyber-incident report to **CERT-In (`incident@cert-in.org.in`)**.
  - **T + 72 Hours:** Detailed breach report to **Data Protection Board of India (DPBI)** + affected Data Principal notices (DPDP Rule 7).
- **PoC:** `director@rksglobal.co.in` *(confirm dedicated deputy contact prior to live launch)*.
