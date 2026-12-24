import pandas as pd

# The standalone cleaner - renames columns in a DataFrame based on user input

def rename_column(df: pd.DataFrame, old_name: str, new_name: str):
    if old_name not in df.columns:
        raise ValueError(f"Column '{old_name}' does not exist in the DataFrame.")
    
    # Validate new column name
    new_name = new_name.strip()
    
    if not new_name:
        raise ValueError("New column name cannot be empty.")
    
    # Prevent duplcicate column names
    if new_name in df.columns:
        raise ValueError(f"Column '{new_name}' already exists in the DataFrame.")
    
    if new_name == old_name:
        raise ValueError("New column name must be different from the old column name.")
    
    # Rename the existing (selected) column to the new name
    cleaned_df = df.rename(columns={old_name: new_name})
    
    return cleaned_df