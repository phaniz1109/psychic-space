import matplotlib.pyplot as plt
from typing import Optional


def plot(series, label: Optional[str] = None, color: Optional[str] = None, linewidth: Optional[float] = None):
    """
    Plot a series (Pine Script plot() equivalent)
    
    Args:
        series: pandas Series or array to plot
        label: Optional label for the plot
        color: Optional color (string or color object with .value attribute)
        linewidth: Optional line width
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
        # Do not show automatically in library code; leave to caller
    except Exception as e:
        # Fallback to console
        print(f"plot error: {e}, series: {str(series)[:120]}")



