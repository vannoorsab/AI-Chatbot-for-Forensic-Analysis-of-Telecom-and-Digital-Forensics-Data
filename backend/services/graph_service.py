import networkx as nx
import pandas as pd
from typing import Dict, List

def build_network_graph(cdr_df: pd.DataFrame) -> Dict:
    """Builds a graph with callers as nodes and calls as edges."""
    if cdr_df.empty:
        return {"nodes": [], "edges": []}

    G = nx.Graph()
    
    # Add edges
    for _, row in cdr_df.iterrows():
        caller = row['calling_number']
        called = row['called_number']
        if G.has_edge(caller, called):
            G[caller][called]['weight'] += 1
        else:
            G.add_edge(caller, called, weight=1)
            
    # Centrality (Kingpin Detection)
    centrality = nx.degree_centrality(G)
    
    nodes = []
    for node in G.nodes():
        nodes.append({
            "id": node,
            "name": node,
            "centrality": round(centrality.get(node, 0), 4),
            "degree": G.degree(node),
            "val": G.degree(node) # Use degree as node size 'val'
        })
        
    links = []
    for u, v, d in G.edges(data=True):
        links.append({
            "source": u,
            "target": v,
            "value": d['weight'] # frontend expects 'value'
        })
        
    return {"nodes": nodes, "links": links}

def detect_communities(G_dict: Dict) -> Dict:
    """Basic community detection using Louvain-like heuristic (optional)."""
    # For now, just return clusters based on connectivity
    # This can be expanded.
    return G_dict
