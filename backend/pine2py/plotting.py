import matplotlib.pyplot as plt
from typing import Optional, Union
import pandas as pd
import numpy as np


def plot(series, label: Optional[str] = None, color: Optional[str] = None, linewidth: Optional[float] = None, strategy_instance=None):
    """
    Plot a series (Pine Script plot() equivalent)
    
    Args:
        series: pandas Series or array to plot
        label: Optional label for the plot
        color: Optional color (string or color object with .value attribute)
        linewidth: Optional line width
        strategy_instance: Strategy instance to store indicator values (auto-detected if None)
    """
    try:
        # Extract color value if it's a color object
        color_value = None
        if color is not None:
            if hasattr(color, 'value'):
                color_value = color.value
            elif isinstance(color, str):
                color_value = color
            else:
                color_value = str(color)
        
        plot_kwargs = {}
        if label:
            plot_kwargs['label'] = label
        if color_value:
            plot_kwargs['color'] = color_value
        if linewidth:
            plot_kwargs['linewidth'] = linewidth
            
        plt.plot(series, **plot_kwargs)
        if label:
            plt.legend()
        
        # Store indicator values for frontend visualization
        # Convert series to list of floats for JSON serialization
        if strategy_instance is not None:
            # Convert pandas Series or numpy array to list
            if isinstance(series, pd.Series):
                values = series.tolist()
            elif isinstance(series, np.ndarray):
                values = series.tolist()
            elif isinstance(series, (list, tuple)):
                values = list(series)
            else:
                values = [float(x) for x in series] if hasattr(series, '__iter__') else [float(series)]
            
            # Use label or generate auto-name
            indicator_name = label if label else f"indicator_{strategy_instance._plot_counter}"
            strategy_instance._plot_counter += 1
            strategy_instance.indicators[indicator_name] = values
        
        # Do not show automatically in library code; leave to caller
    except Exception as e:
        # Fallback to console
        print(f"plot error: {e}, series: {str(series)[:120]}")



