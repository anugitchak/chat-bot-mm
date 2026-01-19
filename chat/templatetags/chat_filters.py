from django import template

register = template.Library()

@register.filter
def split_file_data(body):
    """
    Parses the file metadata string created by the Consumer:
    "[FILE UPLOADED] Name: img.png, URL: /media/..., Type: image/png"
    """
    try:
        data = {}
        
        # FIX: Check for the 16-character prefix and strip it.
        file_prefix = "[FILE UPLOADED] " # 16 characters long
        if body.startswith(file_prefix):
            content = body[len(file_prefix):] # Strip the 16 characters
            
            # The content now starts with: "Name: ..."
            parts = content.split(", ")

            for part in parts:
                if ":" in part:
                    # Split only once to preserve URLs with colons
                    key, value = part.split(": ", 1) 
                    data[key.lower()] = value.strip()
        
        return {
            'name': data.get('name', 'Unknown File'),
            'url': data.get('url', ''),
            'type': data.get('type', 'application/octet-stream')
        }
    except Exception:
        # Return empty data if parsing fails
        return {'name': body, 'url': '', 'type': ''}