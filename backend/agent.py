from dotenv import load_dotenv
load_dotenv()

import os
from google import genai

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def generate_updates(commits, repo_name, revenue_context=None):
    commit_text = "\n".join([f"- {c}" for c in commits])
    
    investor_prompt = f"""You write concise investor updates for startup founders.
Business language. Focus on impact and progress. Maximum 120 words. No technical jargon.
Repository: {repo_name}
Changes: {commit_text}
{f"Revenue: {revenue_context}" if revenue_context else ""}
Write the investor update:"""

    changelog_prompt = f"""You write friendly product changelogs for end users.
Plain simple English. What is new and fixed. Maximum 80 words.
Changes: {commit_text}
Write the changelog:"""

    standup_prompt = f"""You write technical team standups for developers.
Bullet points. What shipped, what is next, blockers. Maximum 100 words.
Repository: {repo_name}
Commits: {commit_text}
Write the standup:"""

    try:
        investor = client.models.generate_content(
            model="gemini-2.0-flash", contents=investor_prompt
        ).text
        changelog = client.models.generate_content(
            model="gemini-2.0-flash", contents=changelog_prompt
        ).text
        standup = client.models.generate_content(
            model="gemini-2.0-flash", contents=standup_prompt
        ).text
        return {
            "investor": investor,
            "changelog": changelog,
            "standup": standup,
            "status": "success"
        }
    except Exception as e:
        return {
            "investor": f"Error: {str(e)}",
            "changelog": f"Error: {str(e)}",
            "standup": f"Error: {str(e)}",
            "status": "error"
        }
