import uuid

_sessions = {}
_session_history = {}
_session_metadata = {}

MAX_HISTORY = 10

# Creates a unique session ID and stores the provided DataFrame in the _sessions dictionary. 
# It also initializes an empty history list for the session in the _session_history dictionary. 
# Returns the generated session ID.

def create_session(df, has_header=True, file_format="csv", filename="cleaned_dataset"):
    
    session_id = str(uuid.uuid4())

    _sessions[session_id] = df.copy(deep=True)
    _session_history[session_id] = []

    _session_metadata[session_id] = {
        "has_header": has_header,
        "file_format": file_format,
        "filename": filename
    }

    return session_id


def get_session_metadata(session_id):
    
    metadata = _session_metadata.get(session_id)

    if metadata is None:
        return None

    return metadata.copy()

def get_dataframe(session_id):
    df = _sessions.get(session_id)

    if df is None:
        return None

    return df.copy(deep=True)


# Updates the DataFrame associated with the given session ID in _sessions dictionary.
def update_dataframe(session_id, df):
    if session_id not in _sessions:
        return False

    history = _session_history[session_id]

    # Save the current dataset before updating
    history.append(_sessions[session_id].copy(deep=True))

    # Keep only the latest 10 snapshots
    if len(history) > MAX_HISTORY:
        history.pop(0)

    _sessions[session_id] = df.copy(deep=True)

    return True


# Undo the last action performed on the DataFrame associated with the given session ID.
def undo_last_action(session_id):
    if session_id not in _sessions:
        return None

    history = _session_history.get(session_id, [])

    if not history:
        return None

    previous_df = history.pop()

    _sessions[session_id] = previous_df.copy(deep=True)

    return previous_df.copy(deep=True)


def delete_session(session_id):
    _sessions.pop(session_id, None)
    _session_history.pop(session_id, None)