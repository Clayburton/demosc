(()=>{
'use strict';
const shop=document.getElementById('ck-plugins'),portal=document.getElementById('ckp-portal');
if(!shop||!portal||shop.dataset.bound)return;
shop.dataset.bound='1';
const one=s=>shop.querySelector(s)||portal.querySelector(s),many=s=>[...shop.querySelectorAll(s),...portal.querySelectorAll(s)];
const CK_TAKES={"Songs":[0,0,0,0,0],"Plucks":[3,1,2,3,2],"Leads":[1,2,4,1,4],"Pads":[4,4,3,2,3]};const CK_CATALOG=[{"id":"pro","category":"instruments","name":"Pro-Osc","url":"https://clayandkelsy.com/ja/pro-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-pro.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=1149","accent":"#3c8ed0","price":29,"demos":[{"title":"Terry Town","src":"https://clayburton.github.io/demosc/home/tape-pro-e25d086295.mp3","duration":13.71,"wave":[0.91,1,0.97,0.91,0.92,0.89,0.92,0.98,0.92,0.89,0.99,0.94,0.98,0.93,0.99,1,0.95,1,0.9,0.97,0.98,0.99,0.94,0.99,1,1,1,1,1,0.91,0.96,1,1,1,0.99,0.89,0.96,1,1,0.97,0.95,1,0.95,0.95,1,1,1,0.91,0.89,0.89,0.94,0.88,0.91,0.77,0.78,0.8,0.87,0.89,0.85,0.76,0.81,0.84,0.86,0.88,0.81,0.77,0.84,0.86,0.87,0.86,0.83,0.86,0.91,0.85,0.82,0.8,0.83,0.65,0.45,0.2]},{"title":"Balto's Beam · リード","src":"https://clayburton.github.io/demosc/collection/audio/pro-1.mp3","duration":2.01,"wave":[0,0.006,0.918,0.855,0.828,0.815,0.803,0.796,0.796,0.791,0.775,0.771,0.772,0.773,0.762,0.762,0.757,0.743,0.715,0.702,0.688,0.663,0.936,0.892,0.835,0.819,0.799,1,0.915,0.867,0.78,0.742,0.722,0.607,0.513,0.412,0.351,0.736,0.65,0.6,0.57,0.553,0.529,0.437,0.386,0.338,0.288,0.566,0.547,0.515,0.514,0.504,0.48,0.425,0.398,0.322,0.294,0.262,0.228,0.187,0.2,0.188,0.169,0.167,0.164,0.162,0.162,0.151,0.162,0.155,0.147,0.142,0.147,0.131,0.116,0.108,0.106,0.105,0.115,0.088]},{"title":"Don't Fret · ベース","src":"https://clayburton.github.io/demosc/collection/audio/pro-2.mp3","duration":3,"wave":[0,0.907,0.98,0.919,0.919,0.712,0.215,0.227,0.224,0.241,0.174,0.9,0.971,0.904,0.899,0.716,0.263,0.261,0.973,0.941,0.888,1,0.899,0.884,0.884,0.802,0.408,0.255,0.217,0.243,0.202,0.963,0.909,0.856,0.851,0.777,0.452,0.336,0.262,0.246,0.208,0.927,0.909,0.869,0.835,0.827,0.495,0.338,0.345,0.28,0.254,0.981,0.902,0.767,0.756,0.85,0.506,0.43,0.424,0.281,0.243,0.225,0.179,0.151,0.133,0.14,0.142,0.109,0.136,0.129,0.104,0.098,0.091,0.071,0.064,0.064,0.065,0.06,0.048,0.05]},{"title":"Doubble Pluck · プラック","src":"https://clayburton.github.io/demosc/collection/audio/pro-3.mp3","duration":2.01,"wave":[0,0.006,0.919,0.904,0.81,0.93,0.922,0.869,0.942,0.85,0.93,0.913,1,0.997,0.869,0.781,0.719,0.624,0.565,0.549,0.458,0.385,0.296,0.277,0.237,0.239,0.216,0.182,0.165,0.167,0.161,0.159,0.163,0.162,0.144,0.146,0.13,0.119,0.114,0.099,0.107,0.101,0.092,0.081,0.084,0.076,0.074,0.066,0.067,0.074,0.072,0.068,0.066,0.06,0.049,0.04,0.039,0.033,0.032,0.034,0.033,0.031,0.028,0.028,0.027,0.024,0.023,0.024,0.023,0.021,0.021,0.02,0.021,0.02,0.02,0.019,0.017,0.016,0.014,0.012]},{"title":"Secret Garden · パッド","src":"https://clayburton.github.io/demosc/collection/audio/pro-4.mp3","duration":2.51,"wave":[0,0.056,0.207,0.369,0.358,0.402,0.46,0.519,0.621,0.704,0.742,0.768,0.765,0.75,0.897,0.816,0.841,0.896,0.948,0.971,1,0.966,0.967,0.926,0.837,0.906,0.979,0.887,0.935,0.951,0.925,0.894,0.803,0.823,0.848,0.768,0.72,0.82,0.928,0.841,0.807,0.815,0.749,0.793,0.772,0.724,0.651,0.703,0.705,0.697,0.634,0.576,0.616,0.599,0.67,0.696,0.73,0.721,0.674,0.611,0.512,0.404,0.451,0.381,0.386,0.422,0.462,0.438,0.419,0.41,0.462,0.436,0.45,0.44,0.41,0.363,0.332,0.325,0.295,0.299]}]},{"id":"chip","category":"instruments","name":"Chip-Osc","url":"https://clayandkelsy.com/ja/chip-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-chip.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=1817","accent":"#40b25f","price":29,"demos":[{"title":"Chip Girl","src":"https://clayburton.github.io/demosc/home/tape-chip-1e74597a49.mp3","duration":16.69,"wave":[1,1,1,0.98,0.99,1,1,1,0.95,0.82,0.76,0.65,0.69,0.53,0.55,0.54,0.54,0.54,0.54,0.6,1,0.88,1,0.85,0.93,1,1,0.91,0.98,0.91,0.8,0.73,0.65,0.6,0.61,0.6,0.62,0.61,0.61,0.61,0.62,0.64,0.47,0.26,0.4,0.68,0.71,0.69,0.68,0.7,0.87,0.86,1,0.67,0.65,1,0.73,0.79,0.77,1,0.97,0.82,1,0.83,0.82,1,0.7,0.87,0.75,1,0.98,0.83,1,0.67,0.67,1,0.75,0.58,0.46,0.38]},{"title":"Chip-Monk · プラック","src":"https://clayburton.github.io/demosc/collection/audio/chip-1.mp3","duration":2.01,"wave":[0,0.004,0.79,0.754,0.528,0.832,0.702,1,0.867,0.676,0.94,0.73,0.852,0.866,0.606,0.55,0.501,0.404,0.387,0.375,0.257,0.259,0.205,0.181,0.164,0.106,0.101,0.08,0.047,0.042,0.038,0.033,0.031,0.025,0.023,0.018,0.024,0.018,0.018,0.019,0.017,0.015,0.013,0.013,0.012,0.01,0.011,0.009,0.008,0.009,0.006,0.008,0.006,0.006,0.006,0.006,0.004,0.004,0,0,0.001,0.005,0.003,0,0,0,0,0,0.005,0.004,0,0,0,0,0,0,0,0,0,0]},{"title":"Game Over · リード","src":"https://clayburton.github.io/demosc/collection/audio/chip-2.mp3","duration":2.01,"wave":[0,0.012,1,0.972,0.927,0.872,0.859,0.843,0.838,0.841,0.838,0.838,0.83,0.832,0.826,0.828,0.832,0.83,0.831,0.839,0.836,0.838,0.922,0.861,0.805,0.778,0.79,0.904,0.956,0.878,0.864,0.858,0.854,0.833,0.714,0.31,0.191,0.954,0.956,0.923,0.882,0.857,0.692,0.435,0.24,0.237,0.185,0.942,0.916,0.873,0.867,0.765,0.636,0.395,0.231,0.253,0.239,0.193,0.172,0.175,0.161,0.139,0.164,0.198,0.17,0.172,0.136,0.127,0.127,0.134,0.139,0.107,0.093,0.101,0.106,0.092,0.093,0.087,0.081,0.072]},{"title":"Hot Sub · ベース","src":"https://clayburton.github.io/demosc/collection/audio/chip-3.mp3","duration":3,"wave":[0,0.888,0.85,0.732,0.682,0.609,0.446,0.407,0.342,0.242,0.182,0.926,0.866,0.73,0.702,0.625,0.522,0.426,0.939,0.87,0.734,0.934,0.917,0.781,0.631,0.547,0.506,0.405,0.349,0.277,0.234,0.922,0.892,0.775,0.659,0.601,0.487,0.389,0.383,0.274,0.272,0.973,0.93,0.787,0.686,0.621,0.511,0.424,0.338,0.295,0.269,1,0.962,0.794,0.72,0.646,0.5,0.459,0.379,0.318,0.235,0.256,0.243,0.291,0.285,0.221,0.196,0.185,0.186,0.172,0.155,0.146,0.151,0.149,0.152,0.135,0.112,0.105,0.1,0.079]},{"title":"Photosynthesis · パッド","src":"https://clayburton.github.io/demosc/collection/audio/chip-4.mp3","duration":2.51,"wave":[0,0.558,0.962,0.863,0.808,0.81,0.822,0.678,0.72,0.859,0.94,0.937,1,0.971,0.925,0.922,0.917,0.914,0.888,0.839,0.809,0.769,0.763,0.758,0.78,0.826,0.852,0.799,0.787,0.757,0.674,0.66,0.633,0.594,0.575,0.558,0.541,0.522,0.539,0.495,0.41,0.416,0.471,0.451,0.443,0.42,0.402,0.376,0.353,0.385,0.378,0.369,0.338,0.379,0.398,0.379,0.331,0.373,0.316,0.312,0.281,0.321,0.328,0.311,0.292,0.29,0.306,0.272,0.292,0.315,0.311,0.274,0.265,0.268,0.261,0.243,0.213,0.247,0.218,0.212]}]},{"id":"jx","category":"instruments","name":"JX-Osc","url":"https://clayandkelsy.com/ja/jx-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-jx.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=2040","accent":"#d85fa6","price":29,"demos":[{"title":"Transformation","src":"https://clayburton.github.io/demosc/home/tape-jx-20d12be2a9.mp3","duration":15.16,"wave":[1,0.84,0.83,0.65,1,1,0.58,0.49,0.51,0.51,0.97,0.72,0.56,1,0.97,0.93,0.86,1,0.96,1,0.51,0.51,0.52,0.93,0.96,0.65,1,1,0.94,0.94,0.72,0.99,0.96,0.51,0.47,0.59,1,0.92,0.68,0.62,1,0.95,0.96,0.74,1,0.89,0.99,0.95,0.96,0.59,1,0.78,0.63,0.99,0.89,0.96,0.92,1,0.94,0.87,0.51,0.55,0.47,0.95,0.94,0.67,1,1,0.97,0.93,0.77,1,1,0.6,0.49,0.59,0.9,0.81,0.35,0.13]},{"title":"Fingerbib · ベース","src":"https://clayburton.github.io/demosc/collection/audio/jx-1.mp3","duration":3,"wave":[0,0.968,0.786,0.716,0.733,0.585,0.425,0.471,0.471,0.412,0.384,1,0.893,0.719,0.722,0.581,0.417,0.455,0.914,0.751,0.702,0.952,0.94,0.727,0.669,0.654,0.352,0.393,0.309,0.318,0.293,0.935,0.792,0.676,0.672,0.602,0.357,0.281,0.271,0.364,0.217,0.69,0.805,0.782,0.733,0.504,0.388,0.331,0.35,0.332,0.333,0.689,0.614,0.581,0.633,0.447,0.372,0.326,0.323,0.332,0.313,0.223,0.156,0.177,0.166,0.195,0.183,0.148,0.135,0.114,0.137,0.131,0.12,0.122,0.107,0.098,0.068,0.058,0.053,0.027]},{"title":"JX Pizz · プラック","src":"https://clayburton.github.io/demosc/collection/audio/jx-2.mp3","duration":2.01,"wave":[0,0.002,0.918,0.825,0.718,0.965,0.894,0.973,0.949,0.686,1,0.962,0.936,0.836,0.662,0.601,0.424,0.297,0.284,0.341,0.309,0.297,0.272,0.277,0.289,0.261,0.272,0.273,0.278,0.237,0.244,0.227,0.253,0.259,0.223,0.216,0.217,0.185,0.205,0.197,0.193,0.18,0.181,0.192,0.157,0.163,0.146,0.169,0.156,0.151,0.153,0.161,0.138,0.138,0.123,0.127,0.141,0.125,0.11,0.111,0.116,0.104,0.116,0.097,0.094,0.111,0.107,0.089,0.094,0.097,0.097,0.091,0.083,0.092,0.091,0.091,0.089,0.074,0.075,0.061]},{"title":"Low String Ensemble · パッド","src":"https://clayburton.github.io/demosc/collection/audio/jx-3.mp3","duration":2.51,"wave":[0,0.124,0.364,0.49,0.599,0.67,0.707,0.733,0.751,0.781,0.813,0.821,0.829,0.863,0.912,0.927,0.9,0.968,1,0.965,0.879,0.917,0.839,0.787,0.762,0.733,0.706,0.723,0.765,0.767,0.752,0.762,0.756,0.757,0.738,0.713,0.653,0.622,0.614,0.613,0.608,0.601,0.578,0.551,0.472,0.44,0.412,0.428,0.401,0.395,0.36,0.352,0.29,0.283,0.29,0.284,0.27,0.258,0.249,0.248,0.265,0.252,0.256,0.236,0.24,0.249,0.248,0.239,0.237,0.227,0.203,0.188,0.185,0.183,0.178,0.17,0.154,0.143,0.131,0.117]},{"title":"Snoty Princess · リード","src":"https://clayburton.github.io/demosc/collection/audio/jx-4.mp3","duration":2.01,"wave":[0,0.014,0.754,0.795,0.765,0.812,0.871,0.857,0.704,0.752,0.803,0.798,0.826,0.855,0.884,0.816,0.768,0.696,0.679,0.754,0.737,0.77,1,0.981,0.942,0.805,0.744,0.908,0.874,0.844,0.805,0.818,0.815,0.666,0.503,0.32,0.241,0.878,0.946,0.94,0.942,0.913,0.893,0.675,0.444,0.35,0.2,0.791,0.831,0.78,0.707,0.701,0.7,0.548,0.402,0.27,0.238,0.184,0.273,0.239,0.228,0.25,0.278,0.234,0.219,0.186,0.181,0.159,0.132,0.129,0.165,0.167,0.118,0.114,0.117,0.086,0.099,0.093,0.114,0.105]}]},{"id":"digi","category":"instruments","name":"Digi-Osc","url":"https://clayandkelsy.com/ja/digi-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-digi.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=2041","accent":"#e08a43","price":29,"demos":[{"title":"Digital Dreams","src":"https://clayburton.github.io/demosc/home/tape-digi-16f6def3e8.mp3","duration":14.54,"wave":[0.87,0.52,0.51,1,0.66,0.52,0.6,0.82,0.5,0.55,1,0.57,0.53,0.92,0.64,0.55,0.77,1,0.54,0.58,0.96,0.52,0.68,1,0.67,0.53,0.52,0.89,0.46,0.65,1,0.77,0.5,0.95,0.86,0.51,0.72,1,0.52,0.49,0.96,0.52,0.52,1,0.85,0.49,0.67,0.84,0.48,0.6,1,0.57,0.5,0.92,0.64,0.49,0.81,1,0.56,0.5,0.99,0.49,0.67,1,0.82,0.46,0.44,0.81,0.49,0.68,1,0.57,0.51,0.79,0.8,0.48,0.65,0.96,0.29,0.13]},{"title":"Brown Octave · リード","src":"https://clayburton.github.io/demosc/collection/audio/digi-1.mp3","duration":2.01,"wave":[0,0.003,0.787,0.755,0.737,0.728,0.729,0.726,0.729,0.735,0.742,0.752,0.761,0.755,0.741,0.744,0.753,0.759,0.77,0.775,0.777,0.776,1,0.855,0.827,0.826,0.824,0.95,0.779,0.784,0.797,0.807,0.793,0.365,0.256,0.242,0.286,0.937,0.879,0.841,0.816,0.787,0.724,0.542,0.372,0.354,0.356,0.78,0.764,0.758,0.737,0.75,0.688,0.47,0.317,0.317,0.287,0.347,0.386,0.377,0.398,0.321,0.342,0.287,0.293,0.312,0.318,0.314,0.249,0.243,0.183,0.193,0.208,0.198,0.243,0.241,0.23,0.218,0.2,0.182]},{"title":"ChewToy · パッド","src":"https://clayburton.github.io/demosc/collection/audio/digi-2.mp3","duration":2.51,"wave":[0,0.011,0.448,0.954,1,0.949,0.938,0.78,0.886,0.949,0.764,0.724,0.67,0.617,0.704,0.763,0.638,0.594,0.564,0.501,0.483,0.475,0.429,0.457,0.368,0.356,0.362,0.364,0.335,0.328,0.29,0.274,0.187,0.124,0.118,0.094,0.107,0.083,0.08,0.089,0.087,0.076,0.069,0.076,0.077,0.078,0.081,0.074,0.073,0.057,0.054,0.042,0.042,0.042,0.043,0.044,0.039,0.035,0.031,0.033,0.028,0.028,0.031,0.025,0.024,0.024,0.023,0.023,0.022,0.019,0.021,0.018,0.017,0.015,0.017,0.017,0.019,0.017,0.016,0.012]},{"title":"Marimba · プラック","src":"https://clayburton.github.io/demosc/collection/audio/digi-3.mp3","duration":2.01,"wave":[0,0.001,0.939,0.877,0.814,0.993,0.894,1,0.929,0.716,0.858,0.704,0.83,0.672,0.491,0.341,0.277,0.25,0.207,0.205,0.18,0.178,0.186,0.181,0.184,0.167,0.157,0.148,0.156,0.144,0.098,0.102,0.109,0.11,0.095,0.099,0.1,0.087,0.089,0.087,0.085,0.073,0.08,0.076,0.072,0.069,0.066,0.058,0.071,0.055,0.058,0.053,0.058,0.057,0.057,0.049,0.052,0.047,0.047,0.044,0.045,0.04,0.043,0.046,0.039,0.032,0.031,0.032,0.033,0.031,0.034,0.029,0.031,0.026,0.028,0.028,0.024,0.02,0.02,0.02]},{"title":"Tech Bass 1 · リード","src":"https://clayburton.github.io/demosc/collection/audio/digi-4.mp3","duration":3,"wave":[0,0.852,0.827,0.812,0.79,0.628,0.353,0.108,0.102,0.092,0.069,0.854,0.83,0.812,0.79,0.636,0.359,0.121,0.851,0.829,0.803,1,0.803,0.799,0.791,0.591,0.37,0.122,0.111,0.088,0.092,0.858,0.839,0.82,0.805,0.608,0.38,0.166,0.152,0.119,0.103,0.676,0.684,0.667,0.662,0.545,0.299,0.16,0.157,0.14,0.105,0.672,0.709,0.68,0.669,0.571,0.333,0.222,0.216,0.195,0.175,0.155,0.123,0.101,0.083,0.067,0.064,0.058,0.058,0.056,0.041,0.033,0.03,0.026,0.025,0.021,0.018,0.02,0.021,0.019]}]},{"id":"moo","category":"instruments","name":"Moo-Osc","url":"https://clayandkelsy.com/ja/moo-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-moo.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=2037","accent":"#9a6ad0","price":29,"demos":[{"title":"Happy Cows","src":"https://clayburton.github.io/demosc/home/tape-moo-64c50c90aa.mp3","duration":17.3,"wave":[1,0.64,0.89,0.9,0.62,0.95,0.43,1,0.98,0.61,1,0.63,0.94,0.96,0.64,0.99,0.63,0.96,1,0.52,1,0.51,0.86,0.94,0.55,0.97,0.55,0.9,0.96,0.62,1,0.5,0.86,0.93,0.62,1,0.57,0.84,0.98,0.69,1,0.67,0.88,0.94,0.6,1,0.63,1,1,0.61,1,0.64,0.88,0.95,0.55,0.99,0.79,0.98,1,0.52,1,0.53,0.88,0.97,0.66,0.98,0.58,0.9,0.9,0.54,1,0.58,0.82,0.9,0.61,0.56,0.5,0.36,0.29,0.09]},{"title":"Clean Viola Bass · ベース","src":"https://clayburton.github.io/demosc/collection/audio/moo-1.mp3","duration":3,"wave":[0,0.966,0.826,0.673,0.624,0.556,0.482,0.377,0.301,0.281,0.268,0.947,0.818,0.654,0.614,0.547,0.486,0.382,0.933,0.818,0.639,1,0.875,0.809,0.763,0.574,0.542,0.451,0.396,0.404,0.355,0.97,0.826,0.819,0.733,0.567,0.527,0.454,0.351,0.312,0.29,0.835,0.866,0.711,0.595,0.485,0.42,0.356,0.304,0.288,0.266,0.835,0.836,0.674,0.582,0.463,0.409,0.357,0.335,0.311,0.3,0.257,0.208,0.189,0.225,0.222,0.19,0.158,0.151,0.147,0.121,0.124,0.131,0.134,0.123,0.107,0.087,0.083,0.077,0.069]},{"title":"Mini EP · プラック","src":"https://clayburton.github.io/demosc/collection/audio/moo-2.mp3","duration":2.01,"wave":[0,0.002,0.765,0.734,0.663,0.868,0.829,0.854,0.882,0.851,1,0.783,0.913,0.88,0.804,0.736,0.685,0.61,0.567,0.513,0.45,0.426,0.335,0.283,0.312,0.343,0.31,0.288,0.264,0.232,0.212,0.246,0.235,0.217,0.204,0.194,0.189,0.195,0.159,0.137,0.153,0.14,0.159,0.151,0.164,0.16,0.138,0.13,0.126,0.147,0.157,0.134,0.117,0.105,0.11,0.112,0.114,0.127,0.122,0.11,0.098,0.086,0.097,0.098,0.1,0.1,0.101,0.091,0.089,0.083,0.093,0.096,0.098,0.098,0.078,0.066,0.065,0.062,0.05,0.048]},{"title":"Noto Moto · パッド","src":"https://clayburton.github.io/demosc/collection/audio/moo-3.mp3","duration":2.51,"wave":[0,0.013,0.135,0.189,0.22,0.297,0.336,0.483,0.465,0.502,0.49,0.484,0.444,0.525,0.508,0.578,0.592,0.673,0.73,0.726,0.815,0.857,0.836,0.858,0.822,0.84,0.877,0.893,0.855,0.912,0.818,0.904,0.888,0.845,0.886,0.809,0.867,0.931,0.898,0.959,1,0.939,0.955,0.874,0.888,0.854,0.771,0.84,0.78,0.783,0.744,0.773,0.756,0.788,0.701,0.787,0.789,0.673,0.737,0.749,0.751,0.786,0.771,0.769,0.715,0.764,0.719,0.686,0.702,0.718,0.708,0.628,0.694,0.672,0.725,0.694,0.668,0.651,0.597,0.571]},{"title":"Solo Trumpet · リード","src":"https://clayburton.github.io/demosc/collection/audio/moo-4.mp3","duration":2.01,"wave":[0,0.001,0.79,0.911,0.878,0.869,0.843,0.824,0.814,0.817,0.814,0.803,0.81,0.816,0.817,0.817,0.791,0.79,0.779,0.782,0.781,0.774,0.83,0.938,0.854,0.824,0.8,0.945,1,0.916,0.879,0.811,0.759,0.62,0.5,0.379,0.321,0.768,0.884,0.875,0.871,0.865,0.869,0.737,0.559,0.353,0.359,0.824,0.858,0.819,0.814,0.864,0.832,0.77,0.607,0.479,0.461,0.373,0.347,0.327,0.292,0.349,0.338,0.315,0.33,0.297,0.31,0.277,0.237,0.24,0.225,0.194,0.185,0.173,0.149,0.141,0.131,0.148,0.157,0.141]}]},{"id":"all","category":"bundles","name":"Osc Collection","url":"https://clayandkelsy.com/ja/osc-collection/","image":"https://clayandkelsy.com/wp-content/uploads/2026/09/ui-collection.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=2652&quantity[2040]=1&quantity[2041]=1&quantity[2037]=1&quantity[1817]=1&quantity[1149]=1","accent":"#c8558c","price":99,"demos":[]},{"id":"dem","category":"free","name":"DEM-Osc","url":"https://clayandkelsy.com/ja/dem-osc/","image":"https://clayandkelsy.com/wp-content/uploads/2026/12/ck-dem.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=6322&quantity=1","accent":"#16b5a6","price":0,"demos":[{"title":"Winter Pad · パッド","src":"https://clayburton.github.io/demosc/collection/audio/dem-1.mp3","duration":8,"wave":[0.713,0.614,0.688,0.762,0.908,0.902,0.862,0.949,0.846,0.842,0.813,0.901,0.807,0.9,0.871,0.941,0.939,0.93,0.937,0.917,0.798,0.842,0.893,0.813,0.793,0.859,0.936,0.9,0.91,0.96,0.876,0.966,0.992,0.77,0.846,0.848,0.959,0.923,0.868,0.837,0.844,1,0.929,0.975,0.897,0.825,0.906,0.942,0.884,0.804,0.811,0.839,0.831,0.781,0.777,0.801,0.898,0.871,0.787,0.742,0.842,0.855,0.813,0.769,0.677,0.721,0.759,0.6,0.65,0.556,0.629,0.592,0.498,0.498,0.384,0.38,0.299,0.262,0.211,0.151]},{"title":"Dem EP · キー","src":"https://clayburton.github.io/demosc/collection/audio/dem-2.mp3","duration":6,"wave":[1,0.946,0.888,0.888,0.755,0.726,0.734,0.737,0.677,0.645,0.608,0.564,0.52,0.529,0.528,0.58,0.607,0.506,0.547,0.497,0.399,0.435,0.396,0.355,0.361,0.304,0.295,0.241,0.232,0.221,0.203,0.228,0.229,0.238,0.236,0.22,0.203,0.207,0.187,0.181,0.181,0.192,0.192,0.167,0.178,0.188,0.165,0.161,0.152,0.116,0.115,0.112,0.101,0.1,0.09,0.085,0.085,0.086,0.074,0.066,0.054,0.064,0.07,0.069,0.061,0.043,0.045,0.039,0.032,0.034,0.033,0.027,0.023,0.02,0.017,0.014,0.013,0.011,0.007,0.005]},{"title":"Big Stack · ベース","src":"https://clayburton.github.io/demosc/collection/audio/dem-3.mp3","duration":5,"wave":[0.903,0.9,0.899,0.89,0.868,0.87,0.866,0.854,0.872,0.875,0.863,0.882,0.88,0.866,0.877,0.874,0.85,0.855,0.852,0.851,0.87,0.919,0.918,0.934,0.981,0.976,0.974,1,0.987,0.956,0.968,0.926,0.906,0.912,0.869,0.865,0.866,0.844,0.85,0.42,0.173,0.086,0.049,0.037,0.028,0.029,0.028,0.028,0.027,0.025,0.026,0.025,0.024,0.024,0.025,0.025,0.024,0.023,0.022,0.022,0.023,0.022,0.02,0.019,0.019,0.018,0.018,0.017,0.015,0.015,0.015,0.014,0.014,0.012,0.01,0.01,0.009,0.007,0.006,0.004]},{"title":"Tube Army · リード","src":"https://clayburton.github.io/demosc/collection/audio/dem-4.mp3","duration":5,"wave":[0.802,0.803,0.903,0.918,0.883,0.917,0.953,0.972,0.963,0.977,0.957,0.951,0.947,0.949,0.943,0.939,0.938,0.936,0.941,0.947,0.955,0.964,0.968,0.974,0.977,0.977,0.977,0.973,0.971,0.967,0.959,0.955,0.964,0.969,0.979,0.986,0.989,0.994,1,0.998,1,0.991,0.528,0.512,0.523,0.504,0.514,0.297,0.238,0.174,0.114,0.085,0.059,0.045,0.041,0.023,0.018,0.019,0.018,0.017,0.017,0.016,0.017,0.017,0.016,0.014,0.014,0.014,0.012,0.01,0.008,0.008,0.007,0.005,0.004,0.003,0.001,0,0,0]},{"title":"1984 · Brass","src":"https://clayburton.github.io/demosc/collection/audio/dem-5.mp3","duration":5,"wave":[0.925,1,0.889,0.848,0.737,0.631,0.522,0.529,0.526,0.619,0.747,0.748,0.657,0.654,0.674,0.676,0.627,0.624,0.687,0.73,0.664,0.694,0.714,0.669,0.698,0.742,0.453,0.27,0.176,0.164,0.144,0.123,0.092,0.087,0.079,0.067,0.057,0.048,0.037,0.027,0.025,0.027,0.023,0.02,0.017,0.017,0.016,0.015,0.014,0.013,0.013,0.014,0.01,0.01,0.009,0.007,0.007,0.006,0.005,0.003,0.002,0.002,0.002,0.002,0.001,0.001,0.001,0.001,0.001,0.001,0.001,0,0,0,0,0,0,0,0,0]}]},{"id":"hotmess","category":"effects","name":"Hot Mess","url":"https://clayandkelsy.com/ja/hot-mess/","image":"https://clayandkelsy.com/wp-content/uploads/2026/12/ck-hot.webp","checkout":"https://clayandkelsy.com/checkout/?add-to-cart=7161","accent":"#b84878","price":39,"demos":[{"title":"Tinker Warble · Tinkerbell","src":"https://clayburton.github.io/strange-demos/song-audio/tinker-warble-mix100.m4a","duration":12.86,"wave":[0.905,0.874,0.74,0.88,0.867,0.714,0.881,0.743,0.616,0.784,0.764,0.585,0.644,0.755,0.692,0.884,0.74,0.662,0.725,0.754,0.715,0.728,0.841,0.731,0.713,0.8,0.787,0.636,0.759,0.697,0.604,0.723,0.689,0.665,0.72,0.754,0.642,0.732,0.761,0.668,0.815,0.835,0.951,0.842,0.84,0.778,0.687,1,0.838,0.707,0.876,0.856,0.795,0.878,0.866,0.809,0.686,0.856,0.722,0.857,0.844,0.572,0.738,0.741,0.571,0.664,0.693,0.631,0.826,0.706,0.698,0.749,0.737,0.671,0.757,0.801,0.77,0.747,0.797,0.772],"original":{"title":"Tinker Warble · オリジナル","src":"https://clayburton.github.io/strange-demos/song-audio/tinker-warble-dry.m4a","duration":12.91,"wave":[0.94,0.94,0.9,0.91,0.93,0.93,0.93,0.91,0.95,0.91,0.95,0.96,0.93,0.94,0.92,0.94,0.93,0.91,0.95,0.94,0.92,1,0.91,0.93,1,0.97,0.97,0.94,0.94,0.9,0.94,0.93,0.93,0.93,0.89,0.95,0.91,0.94,0.94,0.9,0.92,0.93,0.92,0.92,0.97,0.94,0.96,0.96,0.98,0.93,0.97,0.95,1,0.97,0.96,0.96,0.87,0.89,0.89,0.87,0.97,0.93,0.9,0.89,0.94,0.95,0.91,0.93,0.95,0.83,0.87,0.93,0.91,0.99,0.95,0.96,0.96,0.94,1,0.95]}},{"title":"At the Seams · Circle Map","src":"https://clayburton.github.io/strange-demos/song-audio/at-the-seams-mix073.m4a","duration":6.01,"wave":[0,0.683,0.787,1,0.725,0.853,0.725,0.644,0.62,0.812,0.8,0.944,0.78,0.775,0.615,0.559,0.621,0.77,0.899,0.864,0.828,0.687,0.561,0.524,0.987,0.736,0.762,0.752,0.849,0.849,0.762,0.662,0.538,0.518,0.491,0.763,0.864,0.702,0.728,0.765,0.876,0.865,0.763,0.877,0.77,0.738,0.659,0.556,0.514,0.747,0.834,0.626,0.708,0.686,0.598,0.536,0.588,0.754,0.823,0.788,0.724,0.663,0.556,0.52,0.735,0.834,0.823,0.805,0.821,0.725,0.819,0.858,0.772,0.807,0.712,0.797,0.834,0.843,0.805,0.768]},{"title":"Old World · Ikeda Map","src":"https://clayburton.github.io/strange-demos/song-audio/old-world-mix045.m4a","duration":12.86,"wave":[0.474,0.478,0.812,0.635,0.474,0.471,0.473,0.527,0.727,0.71,0.689,0.525,0.518,0.517,0.511,0.638,0.58,0.562,0.512,0.518,0.513,0.511,0.661,0.585,0.517,0.512,0.517,0.521,0.896,0.686,0.565,0.515,0.507,0.51,0.482,1,0.68,0.512,0.527,0.487,0.502,0.494,0.957,0.606,0.489,0.492,0.495,0.49,0.982,0.667,0.593,0.49,0.505,0.487,0.489,0.927,0.679,0.527,0.454,0.444,0.519,0.525,0.782,0.729,0.517,0.519,0.513,0.503,0.746,0.59,0.633,0.519,0.503,0.521,0.508,0.519,0.493,0.511,0.512,0.511]},{"title":"Aliens on the Mix · Ikeda Map","src":"https://clayburton.github.io/strange-demos/song-audio/aliens-on-the-mix-mix036.m4a","duration":16.02,"wave":[0.62,0.229,0.548,0.628,0.318,0.379,1,0.691,0.117,0.508,0.358,0.077,0.04,0.935,0.609,0.023,0.52,0.278,0.33,0.049,0.986,0.159,0.54,0.5,0.317,0.04,0.916,0.684,0.048,0.493,0.29,0.334,0.099,0.97,0.58,0.05,0.51,0.319,0.029,0.018,0.934,0.125,0.464,0.501,0.281,0.335,0.974,0.689,0.084,0.511,0.292,0.064,0.023,0.92,0.401,0.018,0.493,0.286,0.329,0.04,0.958,0.13,0.493,0.497,0.127,0.023,0.911,0.685,0.048,0.533,0.287,0.335,0.171,0.946,0.407,0.036,0.53,0.354,0.075,0.056]},{"title":"Sizzel Kit · Standard Map","src":"https://clayburton.github.io/strange-demos/song-audio/sizzel-kit-mix033.m4a","duration":6.01,"wave":[0.365,1,0.791,0.566,0.562,0.484,0.357,0.578,0.931,0.938,0.505,0.492,0.45,0.362,0.262,0.784,0.868,0.712,0.463,0.432,0.362,0.291,0.238,0.509,0.509,0.824,0.885,0.605,0.493,0.481,0.415,0.321,0.227,0.233,0.592,0.834,0.935,0.489,0.553,0.523,0.794,0.875,0.572,0.459,0.446,0.363,0.291,0.488,0.831,0.852,0.46,0.445,0.411,0.345,0.239,0.788,0.898,0.615,0.491,0.476,0.415,0.321,0.54,0.891,0.891,0.53,0.531,0.634,0.852,0.822,0.395,0.369,0.728,0.84,0.83,0.459,0.47,0.467,0.43,0.388]},{"title":"Hit it Hard · Circle Map","src":"https://clayburton.github.io/strange-demos/song-audio/hit-it-hard-mix016.m4a","duration":16.62,"wave":[0,0.013,0.799,0.887,0.884,0.804,0.782,0.654,0.405,0.015,0.649,0.886,0.76,0.593,1,0.824,0.54,0.197,0.175,0.712,0.82,0.697,0.552,0.769,0.736,0.727,0.539,0.188,0.077,0.005,0,0,0,0,0.119,0.675,0.752,0.784,0.865,0.876,0.868,0.903,0.914,0.43,0.129,0.051,0.057,0.527,0.78,0.767,0.507,0.57,0.531,0.571,0.765,0.558,0.521,0.87,0.821,0.618,0.595,0.103,0.004,0.019,0.099,0.843,0.713,0.916,0.784,0.625,0.738,0.577,0.793,0.785,0.76,0.75,0.621,0.241,0.363,0.323]}]}];
const CK_KONTAKT="https://clayandkelsy.com/checkout/?add-to-cart=2042&quantity=1";
document.body.appendChild(portal);
(() => {
'use strict';
const root=document.querySelector('#ckx-components'); if(!root||!CK_CATALOG)return;
const $=s=>root.querySelector(s),$$=s=>[...many(s)];
const products=CK_CATALOG, byId=Object.fromEntries(products.map(p=>[p.id,p]));
const asset=path=>path;
const audioUrl=src=>src;
/* PORT 3: the collection card auditions the bundle by cycling one real clip per synth. */
if(byId.all&&!byId.all.demos.length){byId.all.demos=['pro','chip','jx','digi','moo'].filter(id=>byId[id]&&byId[id].demos.length).map(id=>{const p=byId[id],d=p.demos[0];return {title:p.name+' \u00b7 '+d.title,src:d.src,duration:d.duration,wave:d.wave};});}
const audio=$('#ckx-audio'),player=$('#ckx-player'),status=$('#ckx-audio-status');
const selected=Object.fromEntries(products.map(p=>[p.id,0]));
let current=null,revision=0,lastTrigger=null;
const time=n=>{n=Number.isFinite(n)?Math.max(0,n):0;return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');};
audio.volume=.35;
// The five drawings, comparison, shop rows and player share one transport.
const voices=CK_TAKES, ids=['pro','chip','jx','digi','moo'];
const q=s=>one(s);
let family='Songs',dry=false,compareMode=false;
const route=q('#ckx-shop');
function updateControls(){
 const active=!!current&&compareMode&&ids.includes(current.id);
 const label=active?'シンセ':current?.id==='all'?'シンセ':'プリセット';
 ['prev','next'].forEach((key,i)=>{
  const btn=$('#ckx-'+key),text=(i?'次の':'前の')+label;
  btn.title=text;btn.setAttribute('aria-label',text);
 });
 if(!current)return;
 describeLink();
 const id=current.id,product=byId[id];
 const card=q('article[data-id="'+id+'"]');
 const cta=id==='hotmess'?card.querySelector('.ckp-btn'):card.querySelector('a[href*="add-to-cart"]');
 route.href=cta.href;
 route.textContent=id==='hotmess'?'7日間無料で試す':id==='dem'?'DEM-Osc を無料で入手':(id==='all'?'5つまとめてカートへ':'カートに入れる')+' $'+product.price;
 route.setAttribute('aria-label',route.textContent+', '+product.name+(id==='dem'?' '+q('#dem-platform').selectedOptions[0].text:''));
 route.title=route.getAttribute('aria-label');
}
q('#dem-platform').addEventListener('change',()=>queueMicrotask(updateControls));
const pathGroup=q('.score');
const curves=[...pathGroup.querySelectorAll('path')];
const originalD=curves[0].getAttribute('d');
const still=matchMedia('(prefers-reduced-motion: reduce)');
function strings(f=0){
 const active=current&&ids.includes(current.id)&&current.index===matchIndex(current.id)&&!audio.paused&&!still.matches;
 if(!active){curves.forEach(p=>p.setAttribute('d',originalD));return}
 const wave=current.clip.wave,w=wave.length;
 const a=wave[Math.min(w-1,Math.floor(f*w))]*9;
 for(const [i,p] of curves.entries()){
  const n=Math.sin(f*18*Math.PI+i*.45)*a;
  p.setAttribute('d','M-10 108 C 125 '+(152+n)+' 188 '+(7-n)+' 356 '+(60+n)+' S 590 '+(202-n)+' 742 '+(123-n)+' S 929 '+(25+n)+' 985 52');
 }
}
still.addEventListener('change',()=>strings());
function chooseMode(mode){
 compareMode=mode;
 updateControls();
}
const matchIndex=id=>voices[family][ids.indexOf(id)];
const error=document.createElement('p');
error.className='ckx-player-error';error.hidden=true;error.setAttribute('role','alert');player.append(error);
const demo=(id,index=selected[id])=>{
 const clip=byId[id].demos[index];
 return (dry&&clip.original)||clip;
};
function bars(node,wave,h){
 node.replaceChildren(...wave.map(v=>{
  const bar=document.createElement('i');
  bar.style.setProperty('--bar',Math.max(2,Math.round(v*h))+'px');
  return bar;
 }));
}
function dockWave(){
 if(!current)return;
 const wave=current.clip.wave;
 const count=Math.max(12,Math.min(wave.length,Math.floor($('#ckx-wave').getBoundingClientRect().width/3.4)));
 const small=Array.from({length:count},(_,i)=>Math.max(...wave.slice(Math.floor(i*wave.length/count),Math.floor((i+1)*wave.length/count))));
 bars($('#ckx-wave'),small,matchMedia('(max-width:760px)').matches?22:32);
 progress();
}
new ResizeObserver(()=>{if(!player.hidden)dockWave()}).observe($('#ckx-wave'));
const deck=q('.deck'),panels=[...deck.querySelectorAll('img')];
const slots=[0,-1,1,-2,2];
function present(id){
 if(deck.dataset.featured===id)return;
 const order=[id,...ids.filter(s=>s!==id)];
 for(const image of panels){
  image.dataset.slot=slots[order.indexOf(image.dataset.panel)];
 }
 deck.dataset.featured=id;
}
function prepare(id,index){
 selected[id]=index;
 if(id==='all')present(ids[index]);
 const d=demo(id);
 for(const s of $$('[data-ckx-preset="'+id+'"]')){
  s.value=String(index);
  const trace=s.parentNode.querySelector('.trace');
  bars(trace,d.wave,15);
 }
 if(id==='hotmess'){
  q('.ab').hidden=index!==0;
  for(const b of $$('[data-mix]'))b.setAttribute('aria-pressed',dry===(b.dataset.mix==='dry'));
 }
}
// The bundle excerpt mentions Chip-Osc. Lead with that take, then let Next browse the collection.
function buttonIndex(b,id){
 if(b.dataset.featuredSynth && current?.id!=='all')return ids.indexOf(b.dataset.featuredSynth);
 return b.matches('.solo,dialog button')?matchIndex(id):selected[id];
}
function reflect(){
 updateControls();
 strings();
 const on=current&&!audio.paused&&!audio.ended;
 const playingSynth=current?.id==='all'?ids[current.index]:current?.id;
 if(ids.includes(playingSynth)&&current.clip.src===demo('all').src)present(playingSynth);
 for(const b of $$('[data-ckx-play]')){
  const id=b.dataset.ckxPlay;
  const i=buttonIndex(b,id);
  const loaded=!!current&&demo(id,i).src===current.clip.src;
  const active=!!(on&&loaded);
  b.classList.toggle('loaded',loaded);
  b.setAttribute('aria-pressed',active);
  b.setAttribute('aria-label',(active?'一時停止：':'再生：')+byId[id].name+'、'+demo(id,i).title);
  const symbol=b.querySelector('.ckx-play-symbol');
  if(symbol)symbol.textContent=active?'Ⅱ':'▶';
  if(b.classList.contains('solo'))b.title=demo(id,i).title;
 }
 for(const card of $$('article[data-ckx-product]')){
  const active=!!current&&demo(card.dataset.ckxProduct).src===current.clip.src;
  card.classList.toggle('has-demo',active);
  card.classList.toggle('is-playing',!!(on&&active));
  if(!active)card.querySelectorAll('.past').forEach(el=>el.classList.remove('past'));
 }
 $('#ckx-player-toggle').textContent=on?'Ⅱ':'▶';
 $('#ckx-player-toggle').setAttribute('aria-label',on?'デモを一時停止':'デモを再生');
 $('#ckx-player-toggle').setAttribute('aria-pressed',!!on);
}
function progress(){
 if(!current)return;
 const t=audio.currentTime||0, end=audio.duration||current.clip.duration;
 const f=Math.min(1,t/end)||0;
 $('#ckx-elapsed').textContent=time(t);$('#ckx-duration').textContent=time(end);
 $('#ckx-seek').value=String(f*100);
 $('#ckx-seek').setAttribute('aria-valuetext',time(t)+' / '+time(end));
 strings(f);const wave=$('#ckx-wave').children;
 for(let i=0;i<wave.length;i++)wave[i].classList.toggle('played',i/wave.length<f);
 for(const slice of $$('article.has-demo .trace')){
  const trace=slice.children;
  for(let i=0;i<trace.length;i++)trace[i].classList.toggle('past',i/trace.length<f);
 }
 
}
async function start(id,index=selected[id],{play=true,from=0,resume=false}={}){
 const product=byId[id],n=product.demos.length;
 index=(index+n)%n;
 const clip=demo(id,index);
 const token=++revision;
 error.hidden=true;
 if(!resume)notice.hidden=true;
 if(!resume||audio.error||current?.clip!==clip){
  audio.pause();current={id,index,clip};
  prepare(id,index);
  if(ids.includes(id)&&index===matchIndex(id))prepare('all',ids.indexOf(id));
  if(id==='all')prepare(ids[index],matchIndex(ids[index]));
  audio.preload="metadata";audio.src=audioUrl(clip.src);audio.load();
  if(from>0)audio.currentTime=from;
  player.hidden=false;root.classList.add('has-player');
  player.style.setProperty('--accent',product.accent);
  $('#open-product').href=product.url;
  $('#ckx-player-art').src=asset(product.image);
  $('#ckx-player-product').textContent=product.name;
  $('#ckx-player-title').textContent=clip.title;
  dockWave();
  progress();
 }else if(audio.ended)audio.currentTime=0;
 reflect();
 if(!play){status.textContent='一時停止中 '+clip.title;return}
 status.textContent='読み込み中 '+clip.title;
 try{
  await audio.play();
  if(token===revision){reflect();status.textContent='再生中 '+product.name+', '+clip.title}
 }catch(e){
  if(token!==revision||e.name==='AbortError')return;
  error.textContent='このデモを再生できませんでした。別のプリセットを試してください。';error.hidden=false;reflect();
 }
}
function toggle(id,index){
 if(current&&current.clip.src===demo(id,index).src&&(id!==current.id||index!==current.index)){
  // Each linked control refers to the same take, even with different buying options.
  if(!audio.paused&&!audio.ended){revision++;audio.pause();status.textContent='一時停止中 '+current.clip.title;reflect();return}
  start(id,index,{from:audio.ended?0:audio.currentTime});return;
 }
 if(current?.id===id&&current.index===index&&!audio.paused&&!audio.ended){
  revision++;audio.pause();status.textContent='一時停止中 '+byId[id].name;reflect();
 }else start(id,index,{resume:true});
}
function setFamily(name){
 chooseMode(true);
 family=name;
 for(const b of $$('[data-voice]'))b.setAttribute('aria-pressed',b.dataset.voice===name);
 byId.all.demos=ids.map(id=>({...demo(id,matchIndex(id)),title:byId[id].name+' · '+demo(id,matchIndex(id)).title}));
 const bundle=q('[data-ckx-preset=all]');
 byId.all.demos.forEach((d,i)=>bundle.options[i].text=d.title);
 for(const id of ids)prepare(id,matchIndex(id));
 prepare('all',selected.all);reflect();
 if(current&&(ids.includes(current.id)||current.id==='all'))start(current.id,selected[current.id],{play:!audio.paused&&!audio.ended});
}
document.addEventListener('click',e=>{
 if(!shop.contains(e.target)&&!portal.contains(e.target))return;
 const voice=e.target.closest('[data-voice]');
 if(voice){if(family!==voice.dataset.voice||ids.some(id=>selected[id]!==matchIndex(id)))setFamily(voice.dataset.voice);else chooseMode(true);return}
 const mix=e.target.closest('[data-mix]');
 if(mix){
  const next=mix.dataset.mix==='dry';
  if(next===dry)return;
  dry=next;prepare('hotmess',0);
  if(current?.id==='hotmess')start('hotmess',0,{play:!audio.paused,from:audio.ended?0:audio.currentTime});
  reflect();return;
 }
 const b=e.target.closest('[data-ckx-play]');
 if(!b)return;
 lastTrigger=b;const id=b.dataset.ckxPlay;
 if(!current||audio.paused||demo(id,buttonIndex(b,id)).src!==current.clip.src)chooseMode(b.matches('.solo,dialog button'));
 toggle(id,buttonIndex(b,id));
});
for(const s of $$('[data-ckx-preset]')){
 const id=s.dataset.ckxPreset;prepare(id,0);
 s.onchange=()=>{
  const i=Number(s.value);
  if(current&&(current.id===id||current.clip.src===demo(id).src)){chooseMode(false);start(id,i,{play:!audio.paused})}
  else {prepare(id,i);reflect()}
 };
}
setFamily('Songs');
$('#ckx-player-toggle').onclick=()=>{if(current)toggle(current.id,current.index)};
function showComparedRow(id){
 if(!dialog.open)return;
 const panel=q('.ckx-compare-panel');
 const row=panel.querySelector('[data-ckx-play="'+id+'"]').closest('tr');
 const bounds=row.getBoundingClientRect(),paper=panel.getBoundingClientRect();
 const top=Math.max(paper.top,panel.querySelector('.ckx-compare-heading').getBoundingClientRect().bottom);
 const delta=bounds.top<top?bounds.top-top:Math.max(0,bounds.bottom-paper.bottom+4);
 if(delta)panel.scrollBy({top:delta,behavior:still.matches?'instant':'smooth'});
}
function step(delta){
 if(!current)return;
 if(compareMode&&ids.includes(current.id)){
  const id=ids[(ids.indexOf(current.id)+delta+ids.length)%ids.length];
  start(id,matchIndex(id));showComparedRow(id);
 }else start(current.id,current.index+delta);
}
$('#ckx-prev').onclick=()=>step(-1);
$('#ckx-next').onclick=()=>step(1);
$('#ckx-player-close').onclick=()=>{
 revision++;current=null;audio.pause();audio.preload='none';audio.removeAttribute('src');audio.load();
 player.hidden=true;root.classList.remove('has-player');error.hidden=true;notice.hidden=true;reflect();restorePlayerFocus();
};
audio.onplay=audio.onpause=reflect;
audio.onended=()=>{reflect();status.textContent='デモが終わりました。'};
audio.onerror=()=>{if(current){error.textContent='このデモを読み込めませんでした。別のプリセットを試してください。';error.hidden=false;reflect()}};
audio.ontimeupdate=audio.onloadedmetadata=progress;
$('#ckx-seek').oninput=e=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/100};
$('#ckx-volume').oninput=e=>audio.volume=Number(e.target.value)/100;

// Return to a named sound. Only catalog entries can be restored.
// Local files never expose a filesystem path to the clipboard or share sheet.
const saveButton=$('#ckx-return');
const saveLabel=saveButton.querySelector('span');
const local=location.protocol==='file:';
const canShare=!local&&typeof navigator.share==='function'&&matchMedia('(pointer:coarse)').matches;
const notice=$('#ckx-confirm');
let dismiss;
function message(text) {
 clearTimeout(dismiss);notice.textContent=text;notice.hidden=false;
 dismiss=setTimeout(()=>notice.hidden=true,3000);
}
const CK_EN={"Balto's Beam · リード":"Balto’s Beam · Lead","Don't Fret · ベース":"Don’t Fret · Bass","Doubble Pluck · プラック":"Doubble Pluck · Pluck","Secret Garden · パッド":"Secret Garden · Pad","Chip-Monk · プラック":"Chip-Monk · Pluck","Game Over · リード":"Game Over · Lead","Hot Sub · ベース":"Hot Sub · Bass","Photosynthesis · パッド":"Photosynthesis · Pad","Fingerbib · ベース":"Fingerbib · Bass","JX Pizz · プラック":"JX Pizz · Pluck","Low String Ensemble · パッド":"Low String Ensemble · Pad","Snoty Princess · リード":"Snoty Princess · Lead","Brown Octave · リード":"Brown Octave · Lead","ChewToy · パッド":"ChewToy · Pad","Marimba · プラック":"Marimba · Pluck","Tech Bass 1 · リード":"Tech Bass 1 · Lead","Clean Viola Bass · ベース":"Clean Viola Bass · Bass","Mini EP · プラック":"Mini EP · Pluck","Noto Moto · パッド":"Noto Moto · Pad","Solo Trumpet · リード":"Solo Trumpet · Lead","Winter Pad · パッド":"Winter Pad · Pad","Dem EP · キー":"Dem EP · Keys","Big Stack · ベース":"Big Stack · Bass","Tube Army · リード":"Tube Army · Lead","Tinker Warble · オリジナル":"Tinker Warble · Original"};
const slug=s=>Object.entries(CK_EN).reduce((t,[a,b])=>t.split(a).join(b),s).toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
function soundHash(){
 if(!current)return '';
 const {id,clip}=current;
 const mode=id==='all'||(ids.includes(id)&&compareMode)?family.toLowerCase():'preset';
 return '#listen/'+id+'/'+mode+'/'+slug(clip.title);
}
function describeLink(){
 const saved=local&&!!current&&location.hash===soundHash();
 const text=local?(saved?'保存しました':'保存'):(canShare?'共有':'リンクをコピー');
 const hint=local?'ブックマークできるように、このデモをアドレスに残す':(canShare?'このデモを共有':'このデモへのリンクをコピー');
 saveLabel.textContent=text;
 saveButton.title=hint;
 saveButton.setAttribute('aria-label',text+' · '+hint);
 saveButton.classList.toggle('saved',saved);
 saveButton.querySelector('.bookmark').style.display=local?'block':'none';
 saveButton.querySelector('.link').style.display=local?'none':'block';
}
saveButton.onclick=async()=>{
 if(!current)return;
 const u=new URL(location.href);u.search='';u.hash=soundHash();
 const title=byId[current.id].name+' · '+current.clip.title;
 if(local){
  try{history.replaceState(null,'',u)}catch{location.hash=u.hash}
  describeLink();message('デモをこのアドレスに保存しました。ブックマークすると、また聴けます。');return;
 }
 if(canShare){
  try{await navigator.share({title,url:u.href});return}
  catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(u.href);message('デモのリンクをコピーしました。')}
 catch{window.prompt('このデモのリンクをコピーしてください',u.href)}
};
function restoreSound(){
 describeLink();
 const parts=location.hash.slice(1).split('/');
 if(parts.length!==4||parts[0]!=='listen')return;
 const [,id,mode,key]=parts;
 if(![...ids,'all','hotmess','dem'].includes(id))return;
 const group=Object.keys(voices).find(name=>name.toLowerCase()===mode);
 const product=byId[id];
 const match=group&&(id==='all'||ids.includes(id));
 let i,original=false;
 if(match){
  if(id==='all'){
   i=ids.findIndex((s,n)=>slug(byId[s].name+' · '+byId[s].demos[voices[group][n]].title)===key);
  }else{
   i=voices[group][ids.indexOf(id)];
   if(slug(product.demos[i].title)!==key)return;
  }
 }else{
  if(mode!=='preset'||id==='all')return;
  i=product.demos.findIndex(d=>slug(d.title)===key);
  if(id==='hotmess'&&slug(product.demos[0].original.title)===key){i=0;original=true}
 }
 if(i<0)return;
 audio.pause();current=null;
 if(id==='hotmess')dry=original;
 if(match)setFamily(group);
 chooseMode(!!match);
 const card=q('article[data-id="'+id+'"]');
 lastTrigger=card.querySelector('.audition');
 start(id,i,{play:false});
 requestAnimationFrame(()=>{
  if(location.hash!==soundHash())return;
  const target=match&&id!=='all'?q('.overture'):card;
  target.scrollIntoView({block:'center',behavior:'instant'});
 });
}
window.addEventListener('hashchange',()=>queueMicrotask(restoreSound));
queueMicrotask(restoreSound);

document.addEventListener('visibilitychange',()=>{if(document.hidden){revision++;audio.pause();}});window.addEventListener('pagehide',()=>{revision++;audio.pause();});
/* Native modal top-layer fix. Move the SAME controls; the audio element stays put. */
const dialog=$('#ckx-compare'),home=$('#ckx-player-home');
let modalOpener=null,oldOverflow='';
function sizePlayerClearance(){
 const clearance=player.hidden?0:Math.ceil(player.getBoundingClientRect().height)+24;
 root.style.setProperty('--ckx-player-clearance',clearance+'px');
}
const playerSize=new ResizeObserver(sizePlayerClearance);playerSize.observe(player);
function restorePlayerFocus(){
 if(dialog.open){(lastTrigger&&dialog.contains(lastTrigger)?lastTrigger:$('#ckx-compare-close')).focus({preventScroll:true});}
 else if(lastTrigger?.getClientRects().length)lastTrigger.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 if(!shop.contains(e.target)&&!portal.contains(e.target))return;
 const trigger=e.target.closest('.ckx-compare-open');if(!trigger||dialog.open)return;
 modalOpener=trigger;oldOverflow=document.documentElement.style.overflow;
 dialog.append(player);dialog.showModal();document.documentElement.style.overflow='hidden';
 sizePlayerClearance();$('#ckx-compare-close').focus({preventScroll:true});
});
$('#ckx-compare-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('close',()=>{
 if(dialog.open)return;   /* PORT: a close event that lands after a reopen must not pull the dock out of the open dialog */
 home.append(player);document.documentElement.style.overflow=oldOverflow;
 sizePlayerClearance();modalOpener?.focus({preventScroll:true});
});
})();
(() => {
const $=s=>one(s),$$=s=>[...many(s)];
const dem=$('[data-id=dem]'),format=$('#dem-platform'),get=dem.querySelector('.ckp-btn');
const native=get.getAttribute('href');
format.value=/^win/i.test(navigator.userAgentData?.platform||navigator.platform||'')?'kontakt':'native';
function installChoice(){
 const isKontakt=format.value==='kontakt';
 get.href=isKontakt?CK_KONTAKT:native;
 get.setAttribute('aria-label','DEM-Osc を無料で入手：'+(isKontakt?'Kontakt Player':'Mac（VST3・AU）'));
 CK_CATALOG.find(p=>p.id==='dem').checkout=get.href;
}
format.onchange=installChoice;installChoice();
const filters=$$('.toolbar [data-cat]'), cards=$$('.shelf article');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function filter(cat,update=false){
 if(!filters.some(b=>b.dataset.cat===cat)) cat='all';
 $('.picker select').value=cat;
 $('.reviews').hidden=!['all','bundles','instruments'].includes(cat);
 $('.credentials').hidden=cat!=='all';
 filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===cat));
 cards.forEach(c=>c.hidden=cat!=='all'&&c.dataset.cat!==cat);
 const count=cards.filter(c=>!c.hidden).length;
 $('.shelf').dataset.filter=cat;
 $('#count').textContent=count+'件の商品';
 for(const row of $$('.features,.extras,.rack'))row.hidden=!row.querySelector('article:not([hidden])');
 if(update){
  try{let u=new URL(location.href); u.hash=cat==='all'?'':cat; history.replaceState(null,'',u)}catch{}
  if($('.toolbar').parentNode.getBoundingClientRect().top<0) window.scrollBy(0,$('.toolbar').parentNode.getBoundingClientRect().top);
 }
}
$('[data-singles]').onclick=()=>{
 filter('instruments',true);
 const heading=$('#rack-title');
 heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});
 window.scrollBy(0,$('.toolbar').parentNode.getBoundingClientRect().top);
};
const sample=$('[data-free]');
sample.onclick=()=>{
 filter('free',true);
 dem.setAttribute('tabindex','-1');dem.focus({preventScroll:true});
 window.scrollBy(0,$('.toolbar').parentNode.getBoundingClientRect().top);
};
$('.picker select').onchange=e=>filter(e.target.value,true);
filters.forEach(b=>b.onclick=()=>filter(b.dataset.cat,true));
window.addEventListener('hashchange',()=>filter(location.hash.slice(1)));
filter(location.hash.slice(1));
const v=$('video'), toggle=$('#film'),modal=$('#ckx-compare');
let visible=false,enabled=!motion.matches;
function sync(){
 const show=visible&&!document.hidden&&!modal.open&&enabled;
 if(show){
  if(!v.hasAttribute('src'))v.src=v.dataset.video;
  v.muted=true;
  v.play().catch(e=>{if(e.name==='NotAllowedError'){enabled=false;sync()}});
 }else v.pause();
 toggle.setAttribute('aria-label','Hot Mess の映像を'+(enabled?'一時停止':'再生'));
 toggle.setAttribute('aria-pressed',!!enabled);
}
v.onplaying=()=>v.classList.add('ready');
v.onerror=()=>toggle.hidden=true;
toggle.onclick=()=>{enabled=!enabled;sync()};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.01}).observe(v);
new MutationObserver(sync).observe(modal,{attributes:true,attributeFilter:['open']});
motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
document.addEventListener('visibilitychange',sync);
sync();
})();


})();
