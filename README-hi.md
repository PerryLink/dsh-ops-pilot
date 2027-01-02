<div align="center">

# dsh-ops-pilot

**DSH के लिए रीड-ओनली कंटेनर और क्लस्टर ट्रबलशूटिंग कोपायलट (Docker / Compose / Kubernetes / SSH): रेडैक्टेड लॉग टेलिंग, नेमस्पेस आइसोलेशन और Fail-Closed गार्डेड निष्पादन**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-ops-pilot`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **मल्टी-रनटाइम रीड-ओनली निरीक्षण**: Docker (Windows `//./pipe/docker_engine` सहित), Docker Compose, Kubernetes और SSH लक्ष्यों की खोज व स्थिति जांच एकीकृत करता है।
- **3-स्तरीय डिफ़ॉल्ट रीड-ओनली सुरक्षा**: डिफ़ॉल्ट रूप से `readOnly: true` रहता है और केवल 6 रीड-ओनली टूल दिखाता है; `ops_exec_guarded` छिपा रहता है और राइट मोड में भी Fail-Closed `ctx.approval` आवश्यक है।
- **नेमस्पेस आइसोलेशन व हार्ड कमांड ब्लॉक**: Kubernetes रीड `allowedNamespaces` तक सीमित हैं; गार्डेड मोड में भी `kubectl exec/delete/apply` और `docker run --privileged` स्थायी रूप से अवरुद्ध हैं।
- **सीमित रेडैक्टेड लॉग्स व क्रेडेंशियल अलगाव**: `ops_tail_logs` ऑटो-रेडैक्शन के साथ `maxLogLines` और `maxSummaryBytes` (`8192` बाइट्स) लागू करता है, जबकि रीड-ओनली SSH `dsh-keyseam` का उपयोग कर पाइप व रीडायरेक्शन रोकता है।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-ops-pilot
```

रीड-ओनली मोड में तुरंत `ops_list_targets`, `ops_inspect_container` और `ops_tail_logs` का उपयोग शुरू करें।

## अंतर्निहित टूल

| टूल | डिफ़ॉल्ट (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `ops_list_targets` | उपलब्ध (रीड-ओनली) | Docker (Windows नेम्ड पाइप सहित), Compose, Kubernetes और SSH लक्ष्यों की सूची देखें। |
| `ops_inspect_container` | उपलब्ध (रीड-ओनली) | कंटेनर स्थिति, पोर्ट मैपिंग, संसाधन उपयोग और मास्क किए गए कॉन्फ़िग मेटाडेटा की जांच करें। |
| `ops_tail_logs` | उपलब्ध (रीड-ओनली) | ऑटो-रेडैक्शन के साथ `maxLogLines` और `maxSummaryBytes` सीमा के भीतर लॉग देखें। |
| `ops_k8s_get` | उपलब्ध (रीड-ओनली) | `allowedNamespaces` के भीतर Kubernetes संसाधनों की रीड-ओनली क्वेरी करें। |
| `ops_k8s_events` | उपलब्ध (रीड-ओनली) | अनुमत नेमस्पेस में Kubernetes अलर्ट और शेड्यूलिंग इवेंट प्राप्त करें। |
| `ops_ssh_readonly` | उपलब्ध (रीड-ओनली) | `dsh-keyseam` के माध्यम से रीड-ओनली SSH निदान चलाएँ (पाइप और रीडायरेक्शन अवरुद्ध)। |
| `ops_exec_guarded` | छिपा हुआ (राइट मोड + अनुमोदन) | `readOnly: false` और Fail-Closed `ctx.approval` आवश्यक; `kubectl exec/delete/apply` व `docker run --privileged` फिर भी हार्ड-ब्लॉक रहते हैं। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-ops-pilot` प्लगइन को सक्षम या अक्षम करें। |
| `readOnly` | `boolean` | `true` | 3-स्तरीय रीड-ओनली डिफ़ॉल्ट; `true` होने पर केवल 6 रीड-ओनली टूल उपलब्ध होते हैं। |
| `allowedNamespaces` | `string[]` | `["default"]` | निरीक्षण के लिए अनुमत Kubernetes नेमस्पेस की अनुमति सूची। |
| `maxLogLines` | `number` | `200` | प्रति `ops_tail_logs` कॉल लौटाई जाने वाली अधिकतम लॉग पंक्तियाँ। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए गए सारांश के लिए अधिकतम बाइट बजट (G8)। |

पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **शून्य-प्लेनटेक्स्ट क्रेडेंशियल व शेल सुरक्षा**: SSH कुंजियाँ `dsh-keyseam` के माध्यम से होस्ट-साइड पर अलग रहती हैं; रीड-ओनली SSH पाइप, रीडायरेक्शन और चेन्ड कमांड अस्वीकार करता है।
- **Fail-Closed अनुमोदन व हार्ड गार्डरेल**: अनुमोदन अनुपलब्ध या अस्वीकृत होने पर `ops_exec_guarded` तुरंत रुक जाता है, और विनाशकारी क्लस्टर या प्रिविलिज्ड कंटेनर कमांड कोड में स्थायी रूप से अवरुद्ध हैं।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जांच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) और [LICENSE](LICENSE) देखें।
