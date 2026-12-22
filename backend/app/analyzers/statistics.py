import pandas as pd
import numpy as np


def get_statistics(df):
    stats = df.describe(include="all")

    # Replace infinite values with NaN
    stats = stats.replace([np.inf, -np.inf], np.nan)

    # Convert NaN values to None for JSON compatibility
    stats = stats.astype(object).where(pd.notna(stats), None)

    return stats.to_dict()