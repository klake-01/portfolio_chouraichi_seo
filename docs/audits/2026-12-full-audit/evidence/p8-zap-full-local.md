# ZAP Scanning Report

ZAP by [Checkmarx](https://checkmarx.com/).


## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 2 |
| Medium | 5 |
| Low | 6 |
| Informational | 5 |




## Insights

| Level | Reason | Site | Description | Statistic |
| --- | --- | --- | --- | --- |
| Low | Warning |  | ZAP errors logged - see the zap.log file for details | 1    |
| Low | Warning |  | ZAP warnings logged - see the zap.log file for details | 25    |
| Info | Informational | http://frontend | Percentage of responses with status code 2xx | 29 % |
| Info | Informational | http://frontend | Percentage of responses with status code 3xx | 27 % |
| Info | Exceeded Low | http://frontend | Percentage of responses with status code 4xx | 43 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type application/javascript | 2 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type application/json | 3 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type application/xml | 3 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type image/png | 1 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type image/webp | 26 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type text/html | 64 % |
| Info | Informational | http://frontend | Percentage of endpoints with content type text/plain | 3 % |
| Info | Informational | http://frontend | Percentage of endpoints with method GET | 100 % |
| Info | Informational | http://frontend | Count of total endpoints | 154    |
| Info | Informational | http://frontend | Percentage of slow responses | 2 % |
| Info | Informational | https://frontend | Percentage of endpoints with method GET | 100 % |
| Info | Informational | https://frontend | Count of total endpoints | 1    |







## Alerts

| Name | Risk Level | Number of Instances |
| --- | --- | --- |
| CORS Misconfiguration | High | Systemic |
| nginx Version with Known Vulnerabilities | High | 1 |
| Backup File Disclosure | Medium | 15 |
| Content Security Policy (CSP) Header Not Set | Medium | Systemic |
| HTTP Only Site | Medium | 1 |
| Missing Anti-clickjacking Header | Medium | Systemic |
| Sub Resource Integrity Attribute Missing | Medium | Systemic |
| Cross-Origin-Embedder-Policy Header Missing or Invalid | Low | 4 |
| Cross-Origin-Opener-Policy Header Missing or Invalid | Low | 3 |
| Cross-Origin-Resource-Policy Header Missing or Invalid | Low | 4 |
| Permissions Policy Header Not Set | Low | Systemic |
| Server Leaks Version Information via "Server" HTTP Response Header Field | Low | Systemic |
| X-Content-Type-Options Header Missing | Low | Systemic |
| Information Disclosure - Suspicious Comments | Informational | 17 |
| Modern Web Application | Informational | Systemic |
| Storable and Cacheable Content | Informational | Systemic |
| Storable but Non-Cacheable Content | Informational | 1 |
| User Agent Fuzzer | Informational | Systemic |




## Alert Detail



### [ CORS Misconfiguration ](https://www.zaproxy.org/docs/alerts/40040/)



##### High (High)

### Description

This CORS misconfiguration could allow an attacker to perform AJAX queries to the vulnerable website from a malicious page loaded by the victim's user agent.
In order to perform authenticated AJAX queries, the server must specify the header "Access-Control-Allow-Credentials: true" and the "Access-Control-Allow-Origin" header must be set to null or the malicious page's domain. Even if this misconfiguration doesn't allow authenticated AJAX requests, unauthenticated sensitive content can still be accessed (e.g intranet websites).
A malicious page can belong to a malicious website but also a trusted website with flaws (e.g XSS, support of HTTP without TLS allowing code injection through MITM, etc).

* URL: http://frontend/Audit
  * Node Name: `http://frontend/Audit`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://vuBHADRS.com`
  * Evidence: `access-control-allow-origin: http://vuBHADRS.com
access-control-allow-credentials: true`
  * Other Info: ``
* URL: http://frontend/Cr%25C3%25A9ation
  * Node Name: `http://frontend/Création`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://vuBHADRS.com`
  * Evidence: `access-control-allow-origin: http://vuBHADRS.com
access-control-allow-credentials: true`
  * Other Info: ``
* URL: http://frontend/E-commerce
  * Node Name: `http://frontend/E-commerce`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://vuBHADRS.com`
  * Evidence: `access-control-allow-origin: http://vuBHADRS.com
access-control-allow-credentials: true`
  * Other Info: ``
* URL: http://frontend/api/
  * Node Name: `http://frontend/api/`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://vuBHADRS.com`
  * Evidence: `access-control-allow-origin: http://vuBHADRS.com
access-control-allow-credentials: true`
  * Other Info: ``
* URL: http://frontend/en/blog/what-to-do-after-website-goes-live/
  * Node Name: `http://frontend/en/blog/what-to-do-after-website-goes-live/`
  * Method: `GET`
  * Parameter: ``
  * Attack: `origin: http://vuBHADRS.com`
  * Evidence: `access-control-allow-origin: http://vuBHADRS.com
access-control-allow-credentials: true`
  * Other Info: ``

Instances: Systemic


### Solution

If a web resource contains sensitive information, the origin should be properly specified in the Access-Control-Allow-Origin header. Only trusted websites needing this resource should be specified in this header, with the most secured protocol supported.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
* [ https://portswigger.net/web-security/cors ](https://portswigger.net/web-security/cors)


#### CWE Id: [ 942 ](https://cwe.mitre.org/data/definitions/942.html)


#### WASC Id: 14

#### Source ID: 1

### [ nginx Version with Known Vulnerabilities ](https://www.zaproxy.org/docs/alerts/20020/)



##### High (Medium)

### Description

The server disclosed the version of a server side technology it is running via an HTTP response header, and that version is affected by known vulnerabilities. The version, header and vulnerabilities, listed by severity, are given in the other info. See the references for the details of each.
Note that some distributions backport security fixes without changing the version number, so check whether the fixes have actually been applied before reporting these as confirmed.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: `The server disclosed that it is running nginx version 1.27.5 via the "Server" HTTP response header.

32 known vulnerabilities: 0 critical, 4 high, 22 medium, 6 low.

High: CVE-2026-113425, CVE-2026-118899, CVE-2026-123007, CVE-2026-42533

Medium: CVE-2026-120967, CVE-2026-121810, CVE-2026-123633, CVE-2026-123634, CVE-2026-15176, CVE-2026-1642, CVE-2026-27654, CVE-2026-27784, CVE-2026-28753, CVE-2026-28755, CVE-2026-32647, CVE-2026-40460, CVE-2026-40701, CVE-2026-42055, CVE-2026-42945, CVE-2026-42946, CVE-2026-56434, CVE-2026-60005, CVE-2026-9256, CVE-2026-95101, CVE-2026-97205, CVE-2026-97629

Low: CVE-2025-53859, CVE-2026-123640, CVE-2026-125283, CVE-2026-27651, CVE-2026-42934, CVE-2026-48142`


Instances: 1

### Solution

Upgrade nginx to a supported version which includes fixes for the listed vulnerabilities. Also configure the server not to disclose its version, e.g. by setting "server_tokens off;".

### Reference


* [ https://nginx.org/en/security_advisories.html ](https://nginx.org/en/security_advisories.html)
* [ https://nginx.org/en/CHANGES ](https://nginx.org/en/CHANGES)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-113425 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-113425)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-118899 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-118899)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123007 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123007)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42533 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42533)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-120967 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-120967)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-121810 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-121810)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123633 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123633)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123634 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123634)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-15176 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-15176)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-1642 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-1642)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27654 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27654)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27784 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27784)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-28753 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-28753)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-28755 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-28755)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-32647 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-32647)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-40460 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-40460)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-40701 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-40701)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42055 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42055)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42945 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42945)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42946 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42946)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-56434 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-56434)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-60005 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-60005)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-9256 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-9256)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-95101 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-95101)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-97205 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-97205)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-97629 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-97629)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2025-53859 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2025-53859)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123640 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-123640)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-125283 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-125283)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27651 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-27651)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42934 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-42934)
* [ https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-48142 ](https://www.zaproxy.org/docs/desktop/addons/passive-scan-rules/nginx-known-vulnerabilities/#cve-2026-48142)


#### CWE Id: [ 1395 ](https://cwe.mitre.org/data/definitions/1395.html)


#### WASC Id: 13

#### Source ID: 3

### [ Backup File Disclosure ](https://www.zaproxy.org/docs/alerts/10095/)



##### Medium (Medium)

### Description

A backup of the file was disclosed by the web server.

* URL: http://frontend/my-admin-portfolio-dashboard%2520-%2520Copy
  * Node Name: `http://frontend/my-admin-portfolio-dashboard - Copy`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard%20-%20Copy`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard%20-%20Copy]`
* URL: http://frontend/my-admin-portfolio-dashboard%2520-%2520Copy%2520(2&29
  * Node Name: `http://frontend/my-admin-portfolio-dashboard - Copy (2)`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard%20-%20Copy%20(2)`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard%20-%20Copy%20(2)]`
* URL: http://frontend/my-admin-portfolio-dashboard%2520-%2520Copy%2520(3&29
  * Node Name: `http://frontend/my-admin-portfolio-dashboard - Copy (3)`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard%20-%20Copy%20(3)`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard%20-%20Copy%20(3)]`
* URL: http://frontend/my-admin-portfolio-dashboard.bac
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.bac`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.bac`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.bac]`
* URL: http://frontend/my-admin-portfolio-dashboard.backup
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.backup`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.backup`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.backup]`
* URL: http://frontend/my-admin-portfolio-dashboard.bak
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.bak`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.bak`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.bak]`
* URL: http://frontend/my-admin-portfolio-dashboard.jar
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.jar`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.jar`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.jar]`
* URL: http://frontend/my-admin-portfolio-dashboard.log
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.log`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.log`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.log]`
* URL: http://frontend/my-admin-portfolio-dashboard.old
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.old`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.old`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.old]`
* URL: http://frontend/my-admin-portfolio-dashboard.swp
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.swp`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.swp`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.swp]`
* URL: http://frontend/my-admin-portfolio-dashboard.tar
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.tar`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.tar`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.tar]`
* URL: http://frontend/my-admin-portfolio-dashboard.zip
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.zip`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.zip`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.zip]`
* URL: http://frontend/my-admin-portfolio-dashboard.~bk
  * Node Name: `http://frontend/my-admin-portfolio-dashboard.~bk`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard.~bk`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard.~bk]`
* URL: http://frontend/my-admin-portfolio-dashboardbackup
  * Node Name: `http://frontend/my-admin-portfolio-dashboardbackup`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboardbackup`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboardbackup]`
* URL: http://frontend/my-admin-portfolio-dashboard~
  * Node Name: `http://frontend/my-admin-portfolio-dashboard~`
  * Method: `GET`
  * Parameter: ``
  * Attack: `http://frontend/my-admin-portfolio-dashboard~`
  * Evidence: ``
  * Other Info: `A backup of [http://frontend/my-admin-portfolio-dashboard] is available at [http://frontend/my-admin-portfolio-dashboard~]`


Instances: 15

### Solution

Do not edit files in-situ on the web server, and ensure that un-necessary files (including hidden files) are removed from the web server.

### Reference


* [ https://cwe.mitre.org/data/definitions/530.html ](https://cwe.mitre.org/data/definitions/530.html)
* [ https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/04-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information.html ](https://owasp.org/www-project-web-security-testing-guide/v41/4-Web_Application_Security_Testing/02-Configuration_and_Deployment_Management_Testing/04-Review_Old_Backup_and_Unreferenced_Files_for_Sensitive_Information.html)


#### CWE Id: [ 530 ](https://cwe.mitre.org/data/definitions/530.html)


#### WASC Id: 34

#### Source ID: 1

### [ Content Security Policy (CSP) Header Not Set ](https://www.zaproxy.org/docs/alerts/10038/)



##### Medium (High)

### Description

Content Security Policy (CSP) is an added layer of security that helps to detect and mitigate certain types of attacks, including Cross Site Scripting (XSS) and data injection attacks. These attacks are used for everything from data theft to site defacement or distribution of malware. CSP provides a set of standard HTTP headers that allow website owners to declare approved sources of content that browsers should be allowed to load on that page — covered types are JavaScript, CSS, HTML frames, fonts, images and embeddable objects such as Java applets, ActiveX, audio and video files.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/seo/
  * Node Name: `http://frontend/seo/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``

Instances: Systemic


### Solution

Ensure that your web server, application server, load balancer, etc. is configured to set the Content-Security-Policy header.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
* [ https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html ](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
* [ https://www.w3.org/TR/CSP/ ](https://www.w3.org/TR/CSP/)
* [ https://w3c.github.io/webappsec-csp/ ](https://w3c.github.io/webappsec-csp/)
* [ https://web.dev/articles/csp ](https://web.dev/articles/csp)
* [ https://caniuse.com/#feat=contentsecuritypolicy ](https://caniuse.com/#feat=contentsecuritypolicy)
* [ https://content-security-policy.com/ ](https://content-security-policy.com/)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 15

#### Source ID: 3

### [ HTTP Only Site ](https://www.zaproxy.org/docs/alerts/10106/)



##### Medium (Medium)

### Description

The site is only served under HTTP and not HTTPS.

* URL: http://frontend/web-development/wordpress/
  * Node Name: `https://frontend/web-development/wordpress/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `Failed to connect.
ZAP attempted to connect via: https://frontend/web-development/wordpress/`


Instances: 1

### Solution

Configure your web or application server to use SSL (https).

### Reference


* [ https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html ](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Protection_Cheat_Sheet.html)
* [ https://letsencrypt.org/ ](https://letsencrypt.org/)


#### CWE Id: [ 311 ](https://cwe.mitre.org/data/definitions/311.html)


#### WASC Id: 4

#### Source ID: 1

### [ Missing Anti-clickjacking Header ](https://www.zaproxy.org/docs/alerts/10020/)



##### Medium (Medium)

### Description

The response does not protect against 'ClickJacking' attacks. It should include either Content-Security-Policy with 'frame-ancestors' directive or X-Frame-Options.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: `x-frame-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: `x-frame-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: `x-frame-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: `x-frame-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/seo/
  * Node Name: `http://frontend/seo/`
  * Method: `GET`
  * Parameter: `x-frame-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``

Instances: Systemic


### Solution

Modern Web browsers support the Content-Security-Policy and X-Frame-Options HTTP headers. Ensure one of them is set on all web pages returned by your site/app.
If you expect the page to be framed only by pages on your server (e.g. it's part of a FRAMESET) then you'll want to use SAMEORIGIN, otherwise if you never expect the page to be framed, you should use DENY. Alternatively consider implementing Content Security Policy's "frame-ancestors" directive.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options)


#### CWE Id: [ 1021 ](https://cwe.mitre.org/data/definitions/1021.html)


#### WASC Id: 15

#### Source ID: 3

### [ Sub Resource Integrity Attribute Missing ](https://www.zaproxy.org/docs/alerts/90003/)



##### Medium (High)

### Description

The integrity attribute is missing on a script or link tag served by an external server. The integrity tag prevents an attacker who have gained access to this server from injecting a malicious content.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />`
  * Other Info: ``
* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<link
      rel="preload"
      as="style"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
    />`
  * Other Info: ``
* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      media="print"
      onload="this.media='all'"
    />`
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<link
      rel="preload"
      as="style"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
    />`
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      media="print"
      onload="this.media='all'"
    />`
  * Other Info: ``

Instances: Systemic


### Solution

Provide a valid integrity attribute to the tag.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity ](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Subresource_Integrity)


#### CWE Id: [ 345 ](https://cwe.mitre.org/data/definitions/345.html)


#### WASC Id: 15

#### Source ID: 3

### [ Cross-Origin-Embedder-Policy Header Missing or Invalid ](https://www.zaproxy.org/docs/alerts/90004/)



##### Low (Medium)

### Description

Cross-Origin-Embedder-Policy header is a response header that prevents a document from loading any cross-origin resources that don't explicitly grant the document permission (using CORP or CORS).

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Embedder-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: `Cross-Origin-Embedder-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Embedder-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/sitemap.xml
  * Node Name: `http://frontend/sitemap.xml`
  * Method: `GET`
  * Parameter: `Cross-Origin-Embedder-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``


Instances: 4

### Solution

Ensure that the application/web server sets the Cross-Origin-Embedder-Policy header appropriately, and that it sets the Cross-Origin-Embedder-Policy header to 'require-corp' for documents.
If possible, ensure that the end user uses a standards-compliant and modern web browser that supports the Cross-Origin-Embedder-Policy header (https://caniuse.com/mdn-http_headers_cross-origin-embedder-policy).

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 14

#### Source ID: 3

### [ Cross-Origin-Opener-Policy Header Missing or Invalid ](https://www.zaproxy.org/docs/alerts/90004/)



##### Low (Medium)

### Description

Cross-Origin-Opener-Policy header is a response header that allows a site to control if others included documents share the same browsing context. Sharing the same browsing context with untrusted documents might lead to data leak.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Opener-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: `Cross-Origin-Opener-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Opener-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``


Instances: 3

### Solution

Ensure that the application/web server sets the Cross-Origin-Opener-Policy header appropriately, and that it sets the Cross-Origin-Opener-Policy header to 'same-origin' for documents.
'same-origin-allow-popups' is considered as less secured and should be avoided.
If possible, ensure that the end user uses a standards-compliant and modern web browser that supports the Cross-Origin-Opener-Policy header (https://caniuse.com/mdn-http_headers_cross-origin-opener-policy).

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 14

#### Source ID: 3

### [ Cross-Origin-Resource-Policy Header Missing or Invalid ](https://www.zaproxy.org/docs/alerts/90004/)



##### Low (Medium)

### Description

Cross-Origin-Resource-Policy header is an opt-in header designed to counter side-channels attacks like Spectre. Resource should be specifically set as shareable amongst different origins.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/robots.txt
  * Node Name: `http://frontend/robots.txt`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``


Instances: 4

### Solution

Ensure that the application/web server sets the Cross-Origin-Resource-Policy header appropriately, and that it sets the Cross-Origin-Resource-Policy header to 'same-origin' for all web pages.
'same-site' is considered as less secured and should be avoided.
If resources must be shared, set the header to 'cross-origin'.
If possible, ensure that the end user uses a standards-compliant and modern web browser that supports the Cross-Origin-Resource-Policy header (https://caniuse.com/mdn-http_headers_cross-origin-resource-policy).

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 14

#### Source ID: 3

### [ Permissions Policy Header Not Set ](https://www.zaproxy.org/docs/alerts/10063/)



##### Low (Medium)

### Description

Permissions Policy Header is an added layer of security that helps to restrict from unauthorized access or usage of browser/client features by web resources. This policy ensures the user privacy by limiting or specifying the features of the browsers can be used by the web resources. Permissions Policy provides a set of standard HTTP headers that allow website owners to limit which features of browsers can be used by the page such as camera, microphone, location, full screen etc.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/seo/
  * Node Name: `http://frontend/seo/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: ``

Instances: Systemic


### Solution

Ensure that your web server, application server, load balancer, etc. is configured to set the Permissions-Policy header.

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy)
* [ https://developer.chrome.com/blog/feature-policy/ ](https://developer.chrome.com/blog/feature-policy/)
* [ https://scotthelme.co.uk/a-new-security-header-feature-policy/ ](https://scotthelme.co.uk/a-new-security-header-feature-policy/)
* [ https://w3c.github.io/webappsec-feature-policy/ ](https://w3c.github.io/webappsec-feature-policy/)
* [ https://www.smashingmagazine.com/2018/12/feature-policy/ ](https://www.smashingmagazine.com/2018/12/feature-policy/)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 15

#### Source ID: 3

### [ Server Leaks Version Information via "Server" HTTP Response Header Field ](https://www.zaproxy.org/docs/alerts/10036/)



##### Low (High)

### Description

The web/application server is leaking version information via the "Server" HTTP response header. Access to such information may facilitate attackers identifying other vulnerabilities your web/application server is subject to.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: ``
* URL: http://frontend/api/
  * Node Name: `http://frontend/api/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: ``
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: ``
* URL: http://frontend/robots.txt
  * Node Name: `http://frontend/robots.txt`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: ``
* URL: http://frontend/sitemap.xml
  * Node Name: `http://frontend/sitemap.xml`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `nginx/1.27.5`
  * Other Info: ``

Instances: Systemic


### Solution

Ensure that your web server, application server, load balancer, etc. is configured to suppress the "Server" header or provide generic details.

### Reference


* [ https://httpd.apache.org/docs/current/mod/core.html#servertokens ](https://httpd.apache.org/docs/current/mod/core.html#servertokens)
* [ https://learn.microsoft.com/en-us/previous-versions/msp-n-p/ff648552(v=pandp.10) ](https://learn.microsoft.com/en-us/previous-versions/msp-n-p/ff648552(v=pandp.10))
* [ https://www.troyhunt.com/shhh-dont-let-your-response-headers/ ](https://www.troyhunt.com/shhh-dont-let-your-response-headers/)


#### CWE Id: [ 497 ](https://cwe.mitre.org/data/definitions/497.html)


#### WASC Id: 13

#### Source ID: 3

### [ X-Content-Type-Options Header Missing ](https://www.zaproxy.org/docs/alerts/10021/)



##### Low (Medium)

### Description

The Anti-MIME-Sniffing header X-Content-Type-Options was not set to 'nosniff'. This allows older versions of Internet Explorer and Chrome to perform MIME-sniffing on the response body, potentially causing the response body to be interpreted and displayed as a content type other than the declared content type. Current (early 2014) and legacy versions of Firefox will use the declared content type (if one is set), rather than performing MIME-sniffing.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: `x-content-type-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: `This issue still applies to error type pages (401, 403, 500, etc.) as those pages are often still affected by injection issues, in which case there is still concern for browsers sniffing pages away from their actual content type.
At "High" threshold this scan rule will not alert on client or server error responses.`
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: `x-content-type-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: `This issue still applies to error type pages (401, 403, 500, etc.) as those pages are often still affected by injection issues, in which case there is still concern for browsers sniffing pages away from their actual content type.
At "High" threshold this scan rule will not alert on client or server error responses.`
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: `x-content-type-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: `This issue still applies to error type pages (401, 403, 500, etc.) as those pages are often still affected by injection issues, in which case there is still concern for browsers sniffing pages away from their actual content type.
At "High" threshold this scan rule will not alert on client or server error responses.`
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: `x-content-type-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: `This issue still applies to error type pages (401, 403, 500, etc.) as those pages are often still affected by injection issues, in which case there is still concern for browsers sniffing pages away from their actual content type.
At "High" threshold this scan rule will not alert on client or server error responses.`
* URL: http://frontend/robots.txt
  * Node Name: `http://frontend/robots.txt`
  * Method: `GET`
  * Parameter: `x-content-type-options`
  * Attack: ``
  * Evidence: ``
  * Other Info: `This issue still applies to error type pages (401, 403, 500, etc.) as those pages are often still affected by injection issues, in which case there is still concern for browsers sniffing pages away from their actual content type.
At "High" threshold this scan rule will not alert on client or server error responses.`

Instances: Systemic


### Solution

Ensure that the application/web server sets the Content-Type header appropriately, and that it sets the X-Content-Type-Options header to 'nosniff' for all web pages.
If possible, ensure that the end user uses a standards-compliant and modern web browser that does not perform MIME-sniffing at all, or that can be directed by the web application/web server to not perform MIME-sniffing.

### Reference


* [ https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/compatibility/gg622941(v=vs.85) ](https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/compatibility/gg622941(v=vs.85))
* [ https://owasp.org/www-community/Security_Headers ](https://owasp.org/www-community/Security_Headers)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 15

#### Source ID: 3

### [ Information Disclosure - Suspicious Comments ](https://www.zaproxy.org/docs/alerts/10027/)



##### Informational (Medium)

### Description

The response appears to contain suspicious comments which may help an attacker.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/en/
  * Node Name: `http://frontend/en/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/
  * Node Name: `http://frontend/seo/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/audit-seo/
  * Node Name: `http://frontend/seo/audit-seo/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/geo-recherche-ia/
  * Node Name: `http://frontend/seo/geo-recherche-ia/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/recherche-mots-cles-contenu/
  * Node Name: `http://frontend/seo/recherche-mots-cles-contenu/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/referencement-local/
  * Node Name: `http://frontend/seo/referencement-local/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/referencement-technique/
  * Node Name: `http://frontend/seo/referencement-technique/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/seo-ecommerce/
  * Node Name: `http://frontend/seo/seo-ecommerce/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/seo-international/
  * Node Name: `http://frontend/seo/seo-international/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/seo/seo-maroc/
  * Node Name: `http://frontend/seo/seo-maroc/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/web-development/ecommerce/
  * Node Name: `http://frontend/web-development/ecommerce/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/web-development/web-applications/
  * Node Name: `http://frontend/web-development/web-applications/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`
* URL: http://frontend/web-development/wordpress/
  * Node Name: `http://frontend/web-development/wordpress/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `omain, never in the admin. -->`
  * Other Info: `The following pattern was used: \bADMIN\b and was detected in likely comment: "<!-- Google Tag Manager with Consent Mode v2: everything denied until the visitor accepts (cookie banner).
         A stored cho", see evidence field for the suspicious comment/snippet.`


Instances: 17

### Solution

Remove all comments that return information that may help an attacker and fix any underlying problems they refer to.

### Reference



#### CWE Id: [ 615 ](https://cwe.mitre.org/data/definitions/615.html)


#### WASC Id: 13

#### Source ID: 3

### [ Modern Web Application ](https://www.zaproxy.org/docs/alerts/10109/)



##### Informational (Medium)

### Description

The application appears to be a modern web application. If you need to explore it automatically then the Client Spider may well be more effective than the standard one.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />
    </noscript>`
  * Other Info: `A noScript tag has been found, which is an indication that the application works differently with JavaScript enabled compared to when it is not.`
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />
    </noscript>`
  * Other Info: `A noScript tag has been found, which is an indication that the application works differently with JavaScript enabled compared to when it is not.`
* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />
    </noscript>`
  * Other Info: `A noScript tag has been found, which is an indication that the application works differently with JavaScript enabled compared to when it is not.`
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />
    </noscript>`
  * Other Info: `A noScript tag has been found, which is an indication that the application works differently with JavaScript enabled compared to when it is not.`
* URL: http://frontend/seo/
  * Node Name: `http://frontend/seo/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `<noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
      />
    </noscript>`
  * Other Info: `A noScript tag has been found, which is an indication that the application works differently with JavaScript enabled compared to when it is not.`

Instances: Systemic


### Solution

This is an informational alert and so no changes are required.

### Reference




#### Source ID: 3

### [ Storable and Cacheable Content ](https://www.zaproxy.org/docs/alerts/10049/)



##### Informational (Medium)

### Description

The response contents are storable by caching components such as proxy servers, and may be retrieved directly from the cache, rather than from the origin server by the caching servers, in response to similar requests from other users. If the response data is sensitive, personal or user-specific, this may result in sensitive information being leaked. In some cases, this may even result in a user gaining complete control of the session of another user, depending on the configuration of the caching components in use in their environment. This is primarily an issue where "shared" caching servers such as "proxy" caches are configured on the local network. This configuration is typically found in corporate or educational environments, for instance.

* URL: http://frontend/
  * Node Name: `http://frontend/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `s-maxage=600`
  * Other Info: ``
* URL: http://frontend/api/
  * Node Name: `http://frontend/api/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: ``
  * Other Info: `In the absence of an explicitly specified caching lifetime directive in the response, a liberal lifetime heuristic of 1 year was assumed. This is permitted by rfc7234.`
* URL: http://frontend/pricing/
  * Node Name: `http://frontend/pricing/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `s-maxage=600`
  * Other Info: ``
* URL: http://frontend/robots.txt
  * Node Name: `http://frontend/robots.txt`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `s-maxage=600`
  * Other Info: ``
* URL: http://frontend/sitemap.xml
  * Node Name: `http://frontend/sitemap.xml`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `max-age=900`
  * Other Info: ``

Instances: Systemic


### Solution

Validate that the response does not contain sensitive, personal or user-specific information. If it does, consider the use of the following HTTP response headers, to limit, or prevent the content being stored and retrieved from the cache by another user:
Cache-Control: no-cache, no-store, must-revalidate, private
Pragma: no-cache
Expires: 0
This configuration directs both HTTP 1.0 and HTTP 1.1 compliant caching servers to not store the response, and to not retrieve the response (without validation) from the cache, in response to a similar request.

### Reference


* [ https://datatracker.ietf.org/doc/html/rfc7234 ](https://datatracker.ietf.org/doc/html/rfc7234)
* [ https://datatracker.ietf.org/doc/html/rfc7231 ](https://datatracker.ietf.org/doc/html/rfc7231)
* [ https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html ](https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html)


#### CWE Id: [ 524 ](https://cwe.mitre.org/data/definitions/524.html)


#### WASC Id: 13

#### Source ID: 3

### [ Storable but Non-Cacheable Content ](https://www.zaproxy.org/docs/alerts/10049/)



##### Informational (Medium)

### Description

The response contents are storable by caching components such as proxy servers, but will not be retrieved directly from the cache, without validating the request upstream, in response to similar requests from other users.

* URL: http://frontend/my-admin-portfolio-dashboard
  * Node Name: `http://frontend/my-admin-portfolio-dashboard`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-cache`
  * Other Info: ``


Instances: 1

### Solution



### Reference


* [ https://datatracker.ietf.org/doc/html/rfc7234 ](https://datatracker.ietf.org/doc/html/rfc7234)
* [ https://datatracker.ietf.org/doc/html/rfc7231 ](https://datatracker.ietf.org/doc/html/rfc7231)
* [ https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html ](https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html)


#### CWE Id: [ 524 ](https://cwe.mitre.org/data/definitions/524.html)


#### WASC Id: 13

#### Source ID: 3

### [ User Agent Fuzzer ](https://www.zaproxy.org/docs/alerts/10104/)



##### Informational (Medium)

### Description

Check for differences in response based on fuzzed User Agent (eg. mobile sites, access as a Search Engine Crawler). Compares the response statuscode and the hashcode of the response body with the original response.

* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: `Header User-Agent`
  * Attack: `Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 6.0)`
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/blog/
  * Node Name: `http://frontend/blog/`
  * Method: `GET`
  * Parameter: `Header User-Agent`
  * Attack: `Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1)`
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/en/blog/
  * Node Name: `http://frontend/en/blog/`
  * Method: `GET`
  * Parameter: `Header User-Agent`
  * Attack: `Mozilla/4.0 (compatible; MSIE 6.0; Windows NT 5.1)`
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/en/blog/
  * Node Name: `http://frontend/en/blog/`
  * Method: `GET`
  * Parameter: `Header User-Agent`
  * Attack: `Mozilla/4.0 (compatible; MSIE 7.0; Windows NT 6.0)`
  * Evidence: ``
  * Other Info: ``
* URL: http://frontend/en/blog/
  * Node Name: `http://frontend/en/blog/`
  * Method: `GET`
  * Parameter: `Header User-Agent`
  * Attack: `Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1)`
  * Evidence: ``
  * Other Info: ``

Instances: Systemic


### Solution



### Reference


* [ https://owasp.org/www-project-web-security-testing-guide/ ](https://owasp.org/www-project-web-security-testing-guide/)



#### Source ID: 1


