import openai
import os
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "your-key-here")
openai.api_key = OPENAI_API_KEY

def get_ai_response(query: str, case_data: Dict, language: str = "English") -> str:
    """Generates a forensic-aware AI response based on case analysis."""
    
    query_lower = query.lower()
    analysis = case_data.get("analysis")
    case_name = case_data.get("case_name", "General")

    if not analysis:
        return f"Assistant: I am ready to analyze **{case_name}**, but no forensic data (CDR/Tower Dumps) has been processed yet. Please upload a dataset to begin the investigation."

    leads = analysis.get("leads", [])
    frequent = analysis.get("frequent_interactions", [])
    risks = analysis.get("risk_scores", [])
    summary = analysis.get("summary", {})

    # Investigative Leads Query
    if "lead" in query_lower or "action" in query_lower or "next" in query_lower:
        if not leads:
            return "Based on my analysis of the current dataset, I haven't identified any high-priority investigative leads yet. The call patterns appear standard."
        
        reply = f"Investigative Leads for **{case_name}**:\n\n"
        for lead in leads:
            icon = "🔴" if lead['priority'] == "High" else "🟡"
            reply += f"{icon} **{lead['type']}**: {lead['target']}\n"
            reply += f"   - **Reason**: {lead['reason']}\n"
            reply += f"   - **Priority**: {lead['priority']}\n\n"
        return reply

    # Pattern/Interaction Query
    if "pattern" in query_lower or "frequent" in query_lower or "often" in query_lower:
        if not frequent:
            return "No unusual frequency patterns detected in this dataset. Most interactions are one-off or low-volume."
        
        reply = f"Frequent Interaction Patterns detected in **{case_name}**:\n\n"
        for inter in frequent[:5]:
            reply += f"- **{inter['calling_number']}** ↔️ **{inter['called_number']}**: {inter['call_count']} calls detected.\n"
        return reply

    # Summary Query
    if "summary" in query_lower or "overall" in query_lower or "tell me" in query_lower:
        return (
            f"Case Intelligence Summary for **{case_name}**:\n"
            f"- **Total Forensic Records**: {summary.get('total_calls', 0)}\n"
            f"- **Unique Targets Identified**: {summary.get('unique_callers', 0)}\n"
            f"- **High-Risk Leads Generated**: {summary.get('high_risk_count', 0)}\n\n"
            f"I have detected {len(leads)} specific leads that require your immediate attention. Would you like to see the details of these leads?"
        )

    # Specific Target Search
    for risk in risks:
        if risk['calling_number'] in query or risk['calling_number'].replace("+91", "") in query:
            return (
                f"Intelligence Report for **{risk['calling_number']}**:\n"
                f"- **Risk Score**: {risk['score']}/100\n"
                f"- **Behavior**: {int(risk['night_count'])} night calls detected.\n"
                f"- **Network**: Connected to {int(risk['unique_contacts'])} unique contacts.\n"
                f"- **Anomaly**: {'Detected' if risk['anomaly_norm'] > 0 else 'None'}\n"
            )

    # I18n Support (Simulated Intelligence)
    if language == "Hindi":
        return f"नमस्ते। मामले **{case_name}** के विश्लेषण में {summary.get('high_risk_count', 0)} संदिग्ध गतिविधियां मिली हैं। क्या आप और जानकारी चाहते हैं?"
    elif language == "Telugu":
        return f"నమస్కారం. **{case_name}** విశ్లేషణలో {summary.get('high_risk_count', 0)} అనుమానాస్పద అంశాలు గుర్తించబడ్డాయి. మరిన్ని వివరాలు కావాలా?"

    return f"Assistant: Analysis of **{case_name}** is complete. I've identified {summary.get('high_risk_count', 0)} high-risk targets across {summary.get('total_calls', 0)} records. Ask me about 'leads', 'patterns', or a specific number to drill down."

def generate_case_summary(case_data: Dict) -> str:
    """Generates a concise summary of the case locally."""
    count = len(case_data.get('suspicious_numbers', []))
    if count == 0:
        return "No significant suspicious activity detected yet."
    return f"Investigation has identified {count} suspicious numbers. High-frequency call patterns and unusual timing detected."
