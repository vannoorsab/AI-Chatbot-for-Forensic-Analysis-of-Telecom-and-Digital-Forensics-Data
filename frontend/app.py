import streamlit as st
import requests
import pandas as pd
import plotly.express as px
import os
import numpy as np
import random
import plotly.graph_objects as go
import networkx as nx

# Page Config
st.set_page_config(
    page_title="Forensic AI | Telecom Data Analysis",
    page_icon="🤖",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Load CSS
with open("frontend/styles.css") as f:
    st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)

# API Base URL
API_URL = "http://localhost:8000/api"

# Helper to fetch cases
@st.cache_data(ttl=10)
def get_cases():
    try:
        resp = requests.get(f"{API_URL}/cases/")
        if resp.status_code == 200:
            return resp.json()
    except:
        return []
    return []

# Session State
if "selected_case" not in st.session_state:
    st.session_state.selected_case = None

# Sidebar Navigation
st.sidebar.title("🤖 Forensic AI")
st.sidebar.subheader("Telecom Data Analysis")

# Quick Create Case
with st.sidebar.expander("➕ Quick Create Case"):
    with st.form("quick_case"):
        new_name = st.text_input("Case Name")
        new_desc = st.text_area("Description")
        if st.form_submit_button("Create"):
            if new_name:
                resp = requests.post(f"{API_URL}/cases/", json={"name": new_name, "description": new_desc})
                if resp.status_code == 200:
                    st.success("Case created!")
                    st.rerun()

st.sidebar.markdown("---")

cases = get_cases()
case_names = [f"{c['case_id']} - {c['name']}" for c in cases]

if not cases:
    st.sidebar.warning("No cases found.")
else:
    selected_option = st.sidebar.selectbox("Active Case", case_names)
    st.session_state.selected_case = next(c for c in cases if f"{c['case_id']} - {c['name']}" == selected_option)

st.sidebar.markdown("---")
page = st.sidebar.radio("Module", ["Dashboard", "Data Upload", "Network Analysis", "AI Assistant", "Personnel"])

def show_dashboard():
    st.title("🛡️ Crime Intelligence Dashboard")
    
    if st.session_state.selected_case:
        case = st.session_state.selected_case
        st.markdown(f"### <span style='color: #00d2ff;'>Case: {case['name']}</span>", unsafe_allow_html=True)
        
        # Fetch detailed case data
        try:
            resp = requests.get(f"{API_URL}/cases/{case['id']}/")
            if resp.status_code == 200:
                data = resp.json()
                analysis = data.get('analysis')
                
                if analysis:
                    cols = st.columns(4)
                    risk_scores = analysis.get('risk_scores', [])
                    suspicious_count = len([r for r in risk_scores if r['score'] >= 60])
                    
                    with cols[0]:
                        st.metric("Total Contacts", len(risk_scores))
                    with cols[1]:
                        st.metric("Suspicious Numbers", suspicious_count)
                    with cols[2]:
                        st.metric("Network Nodes", len(analysis.get('network', {}).get('nodes', [])))
                    with cols[3]:
                        st.metric("Max Risk Score", max([r['score'] for r in risk_scores]) if risk_scores else 0)
                    
                    st.markdown("<br>", unsafe_allow_html=True)
                    
                    # Report Download in Sidebar
                    st.sidebar.markdown("---")
                    if st.sidebar.button("📄 Generate Report"):
                        report_resp = requests.get(f"{API_URL}/report/{case['id']}/")
                        if report_resp.status_code == 200:
                            st.sidebar.download_button(
                                label="📥 Download PDF",
                                data=report_resp.content,
                                file_name=f"Report_{case['case_id']}.pdf",
                                mime="application/pdf"
                            )
                        else:
                            st.sidebar.error("Failed to generate report.")
                    
                    # Visuals
                    c1, c2 = st.columns([2, 1])
                    
                    with c1:
                        st.subheader("🔥 High-Risk Targets")
                        if risk_scores:
                            risk_df = pd.DataFrame(risk_scores).sort_values(by='score', ascending=False).head(15)
                            fig = px.bar(risk_df, x='calling_number', y='score', color='score', 
                                        color_continuous_scale='OrRd', title="Risk Assessment by ID")
                            fig.update_layout(template="plotly_dark", plot_bgcolor='rgba(0,0,0,0)')
                            st.plotly_chart(fig, use_container_width=True)
                        else:
                            st.info("No high-risk targets identified.")
                        
                    with c2:
                        st.subheader("🕵️ Details")
                        if risk_scores:
                            st.dataframe(risk_df[['calling_number', 'score']].head(10), use_container_width=True, hide_index=True)
                        else:
                            st.write("No details available.")
                        
                    st.markdown("---")
                    st.subheader("📈 Case Activity Trend")
                    # Mock timeline
                    dates = pd.date_range(start="2026-03-01", periods=20)
                    activity = np.random.randint(20, 150, size=20)
                    fig_trend = px.area(x=dates, y=activity, title="Telecom Traffic Volume")
                    fig_trend.update_layout(template="plotly_dark", xaxis_title="Date", yaxis_title="Call Count")
                    st.plotly_chart(fig_trend, use_container_width=True)

                else:
                    st.info("No data analysis found. Please upload records to proceed.")
        except Exception as e:
            st.error(f"Analysis retrieval error: {e}")
    else:
        st.info("👋 Welcome! Please select or create a case from the sidebar to begin investigation.")

def show_upload():
    st.title("📂 Data Acquisition & Preprocessing")
    if not st.session_state.selected_case:
        st.warning("Please select a case first.")
        return
        
    case = st.session_state.selected_case
    st.write(f"Uploading data for: **{case['name']}**")
    
    file_type = st.selectbox("Data Type", ["CDR (Call Detail Records)", "Tower Dump", "IPDR"])
    uploaded_file = st.file_uploader("Upload CSV or Excel file", type=["csv", "xlsx"])
    
    if uploaded_file and st.button("Process & Analyze"):
        with st.spinner("Cleaning and analyzing data..."):
            files = {"file": uploaded_file}
            resp = requests.post(f"{API_URL}/upload/{case['id']}/", files=files)
            if resp.status_code == 200:
                st.success("Data uploaded and analyzed successfully!")
                st.rerun()
            else:
                st.error("Upload failed.")

def show_network():
    st.title("🕸️ Network Graph Analysis")
    if not st.session_state.selected_case:
        st.warning("Please select a case first.")
        return
        
    case = st.session_state.selected_case
    try:
        resp = requests.get(f"{API_URL}/cases/{case['id']}/")
        if resp.status_code == 200:
            data = resp.json()
            analysis = data.get('analysis')
            if analysis and 'network' in analysis:
                network = analysis['network']
                st.subheader("Interactive Suspect Correlation Graph")
                
                # Plotly Graph logic
                import plotly.graph_objects as go
                import networkx as nx
                
                G = nx.Graph()
                links = network.get('links', network.get('edges', []))
                for edge in links:
                    weight = edge.get('value', edge.get('weight', 1))
                    G.add_edge(edge['source'], edge['target'], weight=weight)
                
                pos = nx.spring_layout(G, k=0.5, iterations=50)
                
                edge_x = []
                edge_y = []
                for edge in G.edges():
                    x0, y0 = pos[edge[0]]
                    x1, y1 = pos[edge[1]]
                    edge_x.extend([x0, x1, None])
                    edge_y.extend([y0, y1, None])

                edge_trace = go.Scatter(
                    x=edge_x, y=edge_y,
                    line=dict(width=1, color='rgba(150, 150, 150, 0.5)'),
                    hoverinfo='none',
                    mode='lines'
                )

                node_x = []
                node_y = []
                node_text = []
                node_size = []
                node_color = []
                
                centrality = {n['id']: n['centrality'] for n in network['nodes']}
                
                for node in G.nodes():
                    x, y = pos[node]
                    node_x.append(x)
                    node_y.append(y)
                    
                    cent = centrality.get(node, 0)
                    degree = G.degree(node)
                    
                    node_size.append(20 + (cent * 100)) # Scale size by centrality
                    node_color.append(cent)
                    node_text.append(f"<b>Number:</b> {node}<br><b>Connections:</b> {degree}<br><b>Centrality:</b> {cent:.4f}")

                node_trace = go.Scatter(
                    x=node_x, y=node_y,
                    mode='markers+text',
                    hoverinfo='text',
                    text=[n if centrality.get(n, 0) > 0.1 else "" for n in G.nodes()], # Only label key nodes
                    textposition="top center",
                    marker=dict(
                        showscale=True,
                        colorscale='YlOrRd',
                        reversescale=False,
                        color=node_color,
                        size=node_size,
                        colorbar=dict(
                            thickness=15,
                            title='Node Centrality'
                        ),
                        line_width=2,
                        line_color='white'
                    )
                )
                node_trace.text = node_text

                fig = go.Figure(data=[edge_trace, node_trace],
                                layout=go.Layout(
                                    title='<span style="font-size: 20px;">Suspect Connectivity Network</span>',
                                    showlegend=False,
                                    hovermode='closest',
                                    margin=dict(b=20,l=5,r=5,t=40),
                                    annotations=[ dict(
                                        text="Nodes scaled by Centrality (Influence)",
                                        showarrow=False,
                                        xref="paper", yref="paper",
                                        x=0.005, y=-0.002 ) ],
                                    xaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
                                    yaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
                                    template="plotly_dark"
                                ))
                
                st.plotly_chart(fig, use_container_width=True)
                
                st.subheader("Key Intel: Influential Nodes")
                if network['nodes']:
                    nodes_df = pd.DataFrame(network['nodes']).sort_values(by='centrality', ascending=False)
                    st.dataframe(nodes_df.head(10), use_container_width=True, hide_index=True)
                else:
                    st.info("No nodes generated from this data.")
            else:
                st.info("Upload data to see the network map.")
    except Exception as e:
        st.error(f"Error loading network: {e}")

def show_chat():
    st.title("🤖 Case-Aware AI Assistant")
    if not st.session_state.selected_case:
        st.warning("Please select a case first.")
        return
        
    case = st.session_state.selected_case
    st.write(f"Chatting about: **{case['name']}**")
    
    # Language Selection
    lang = st.radio("Language", ["English", "Hindi", "Telugu"], horizontal=True)
    
    # Initialize message history
    if "messages" not in st.session_state:
        st.session_state.messages = []

    # Display chat history
    for message in st.session_state.messages:
        with st.chat_message(message["role"]):
            st.markdown(message["content"])

    # Chat Input
    if prompt := st.chat_input("Ask about suspicious activity..."):
        st.session_state.messages.append({"role": "user", "content": prompt})
        with st.chat_message("user"):
            st.markdown(prompt)

        with st.chat_message("assistant"):
            with st.spinner("Analyzing case data..."):
                resp = requests.post(f"{API_URL}/chat", json={"user_message": prompt, "case_id": case['id']})
                if resp.status_code == 200:
                    answer = resp.json().get("ai_response", "No response.")
                    st.markdown(answer)
                    st.session_state.messages.append({"role": "assistant", "content": answer})
                else:
                    st.error("AI service error.")

def show_officers():
    st.title("👮 Officer Management")
    if not st.session_state.selected_case:
        st.warning("Please select a case first.")
        return
    
    case = st.session_state.selected_case
    st.subheader(f"Personnel for {case['name']}")
    
    with st.form("add_officer"):
        name = st.text_input("Officer Name")
        oid = st.text_input("Officer ID")
        role = st.selectbox("Role", ["Lead", "Assistant"])
        if st.form_submit_button("Add Officer"):
            resp = requests.post(f"{API_URL}/cases/{case['id']}/officers/", 
                                 json={"name": name, "officer_id": oid, "role": role})
            if resp.status_code == 200:
                st.success("Officer added!")
                st.rerun()

def show_settings():
    st.title("⚙️ System Settings")
    st.subheader("Manage Cases")
    
    with st.form("new_case"):
        name = st.text_input("New Case Name")
        desc = st.text_area("Case Description")
        if st.form_submit_button("Create Case"):
            resp = requests.post(f"{API_URL}/cases/", json={"name": name, "description": desc})
            if resp.status_code == 200:
                st.success("Case created!")
                st.rerun()

# Router
if page == "Dashboard": show_dashboard()
elif page == "Data Upload": show_upload()
elif page == "Network Analysis": show_network()
elif page == "AI Assistant": show_chat()
elif page == "Officers": show_officers()
elif page == "Settings": show_settings()
