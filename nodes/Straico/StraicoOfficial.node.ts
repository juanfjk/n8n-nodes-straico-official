import { INodeType, INodeTypeDescription } from 'n8n-workflow';
import { ILoadOptionsFunctions, INodePropertyOptions } from 'n8n-workflow';
import { IExecuteFunctions, NodeOperationError, IHttpRequestOptions, LoggerProxy as Logger } from 'n8n-workflow';

export class StraicoOfficial implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Straico Official',
		name: 'straicoOfficial',
		icon: 'file:straico.svg',
		group: ['transform'],
		version: [1, 2],
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Get data from Straico API',
		defaults: {
			name: 'Straico Official',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'straicoApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.straico.com',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Agent',
						value: 'agent',
					},
					{
						name: 'Chat',
						value: 'chat',
					},
					{
						name: 'File',
						value: 'file',
					},
					{
						name: 'Image',
						value: 'image',
					},
					{
						name: 'Model',
						value: 'models',
					},
					{
						name: 'Prompt',
						value: 'prompt',
					},
					{
						name: 'RAG',
						value: 'rag',
					},
					{
						name: 'TTS',
						value: 'tts',
					},
					{
						name: 'User',
						value: 'user',
					},
					{
						name: 'Video',
						value: 'video',
					},
				],
				default: 'prompt',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['user'],
					},
				},
				options: [
					{
						name: 'Get Info',
						value: 'get',
						action: 'Get user information',
						routing: {
							request: {
								method: 'GET',
								url: '/v0/user',
							},
						},
					},
				],
				default: 'get',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['models'],
					},
				},
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get all models information v1',
						routing: {
							request: {
								method: 'GET',
								url: '/v1/models',
							},
						},
					},
					{
						name: 'Get All Models v2',
						value: 'getAllModelsInfo',
						action: 'Get all models information v2',
					},
					{
						name: 'Get Specific Model v2',
						value: 'getSpecificModel',
						action: 'Get specific model information v2',
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Model ID',
				name: 'modelId',
				type: 'string',
				default: '',
				required: true,
				description: 'The ID of the specific model to get information for (e.g., openai/gpt-4, meta-llama/llama-3.1-8b)',
				placeholder: 'openai/gpt-4.1',
				displayOptions: {
					show: {
						resource: ['models'],
						operation: ['getSpecificModel'],
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['prompt'],
					},
				},
				options: [
					{
						name: 'Completion',
						value: 'completion',
						action: 'Create a completion',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/prompt/completion',
							},
						},
					},
				],
				default: 'completion',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['chat'],
					},
				},
				options: [
					{
						name: 'Completion V2',
						value: 'completionV2',
						action: 'Create a chat completion',
						routing: {
							request: {
								method: 'POST',
								url: '/v2/chat/completions',
							},
						},
					},
				],
				default: 'completionV2',
			},
			{
				displayName: 'Model Names or IDs',
				name: 'models',
				type: 'multiOptions',
				description: 'Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				hint: 'Select one or more models for completion. Leave empty to use smart LLM selector.',
				typeOptions: {
					loadOptionsMethod: 'getModels',
				},
				default: [],
				displayOptions: {
					show: {
						resource: ['prompt'],
						operation: ['completion'],
					},
				},
				routing: {
					request: {
						body: {
							models: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Message',
				name: 'message',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['prompt'],
						operation: ['completion'],
					},
				},
				routing: {
					request: {
						body: {
							message: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Smart LLM Selector',
				name: 'smart_llm_selector',
				type: 'collection',
				placeholder: 'Add Selector',
				default: {},
				displayOptions: {
					show: {
						resource: ['prompt'],
						operation: ['completion'],
						'@version': [1, 2],
					},
				},
				options: [
					{
						displayName: 'Quantity',
						name: 'quantity',
						type: 'number',
						default: 1,
						description: 'Number of models to select (1-4)',
						typeOptions: {
							minValue: 1,
							maxValue: 4,
						},
					},
					{
						displayName: 'Pricing Method',
						name: 'pricing_method',
						type: 'options',
						options: [
							{ name: 'Quality', value: 'quality' },
							{ name: 'Balance', value: 'balance' },
							{ name: 'Budget', value: 'budget' },
						],
						default: 'balance',
						description: 'Pricing strategy for model selection',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['prompt'],
						operation: ['completion'],
					},
				},
				options: [
					{
						displayName: 'Display Transcripts',
						name: 'display_transcripts',
						type: 'boolean',
						default: false,
						description: 'Whether to return transcripts of the files',
					},
					{
						displayName: 'File URLs',
						name: 'file_urls',
						type: 'string',
						default: '',
						hint: 'e.g. https://example.com/file1.pdf,https://example.com/file2.docx',
						description:
							'Comma-separated list of file URLs to analyze (up to 4, previously uploaded via the File Upload endpoint)',
					},
					{
						displayName: 'Images',
						name: 'images',
						type: 'string',
						default: '',
						hint: 'e.g. https://example.com/image1.jpg,https://example.com/image2.png',
						description: 'Comma-separated list of image URLs',
					},
					{
						displayName: 'Max Tokens',
						name: 'max_tokens',
						type: 'number',
						default: 100,
						description: 'Maximum tokens to generate',
						typeOptions: {
							minValue: 1,
							maxValue: 2048,
						},
					},
					{
						displayName: 'Replace Failed Models',
						name: 'replace_failed_models',
						type: 'boolean',
						default: false,
						description: 'Whether to replace failed models with similar ones if available',
					},
					{
						displayName: 'Temperature',
						name: 'temperature',
						type: 'number',
						default: 0.7,
						description: 'Controls creativity and diversity of generated text (0-2)',
						typeOptions: {
							minValue: 0,
							maxValue: 2,
						},
					},
					{
						displayName: 'YouTube URLs',
						name: 'youtube_urls',
						type: 'string',
						default: '',
						hint: 'e.g. https://youtube.com/watch?v=abc123,https://youtube.com/watch?v=def456',
						description: 'Comma-separated list of YouTube video URLs to analyze (up to 4)',
					},
				],
			},
			{
				displayName: 'Simplify',
				name: 'simplify',
				type: 'boolean',
				default: false,
				description: 'Whether to return a simplified version of the response instead of the raw data',
				displayOptions: {
					show: {
						resource: ['prompt'],
						operation: ['completion'],
					},
				},
			},
			// Chat Completion V2 Fields
			{
				displayName: 'Model Names or IDs',
				name: 'models',
				type: 'multiOptions',
				description: 'Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				hint: 'Select one model for chat completion. Leave empty to use smart LLM selector.',
				typeOptions: {
					loadOptionsMethod: 'getModels',
				},
				default: [],
				displayOptions: {
					show: {
						resource: ['chat'],
						operation: ['completionV2'],
					},
				},
			},
			{
				displayName: 'Previous Messages',
				name: 'previousMessages',
				type: 'json',
				default: '',
				description: 'Messages from previous chat completion (drag and drop from previous node output). Should be an array of message objects.',
				hint: 'Designed for drag and drop the full_current_chat field from previous completions outputs.',
				placeholder: '[{"role": "user", "content": "Hello"}, {"role": "assistant", "content": "Hi!"}]',
				displayOptions: {
					show: {
						resource: ['chat'],
						operation: ['completionV2'],
					},
				},
			},
			{
				displayName: 'New Messages',
				name: 'messages',
				type: 'fixedCollection',
				default: { message: [{ role: 'user', content: [{ type: 'text', text: '' }] }] },
				required: false,
				description: 'New messages to add to the chat completion (will be appended after previous messages)',
				displayOptions: {
					show: {
						resource: ['chat'],
						operation: ['completionV2'],
					},
				},
				typeOptions: {
					multipleValues: true,
				},
				options: [
					{
						name: 'message',
						displayName: 'Message',
						values: [
							{
								displayName: 'Role',
								name: 'role',
								type: 'options',
								options: [
									{
										name: 'User',
										value: 'user',
									},
									{
										name: 'Assistant',
										value: 'assistant',
									},
								],
								default: 'user',
								description: 'The role of the message sender',
							},
							{
								displayName: 'Content',
								name: 'content',
								type: 'fixedCollection',
								default: { item: [{ type: 'text', text: '' }] },
								required: true,
								description: 'The content of the message',
								typeOptions: {
									multipleValues: true,
								},
								options: [
									{
										name: 'item',
										displayName: 'Content Item',
										values: [
											{
												displayName: 'Type',
												name: 'type',
												type: 'options',
												options: [
													{
														name: 'Text',
														value: 'text',
													},
													{
														name: 'Image URL',
														value: 'image_url',
													},
												],
												default: 'text',
												description: 'The type of content',
											},
											{
												displayName: 'Text',
												name: 'text',
												type: 'string',
												default: '',
												description: 'The text content',
												displayOptions: {
													show: {
														type: ['text'],
													},
												},
											},
											{
												displayName: 'Image URL',
												name: 'image_url',
												type: 'string',
												default: '',
												description: 'The URL of the image',
												displayOptions: {
													show: {
														type: ['image_url'],
													},
												},
											},
										],
									},
								],
							},
						],
					},
				],
				routing: {
					request: {
						body: {
							messages: '={{ $value.message }}',
						},
					},
				},
			},
			{
				displayName: 'Smart LLM Selector',
				name: 'smart_llm_selector',
				type: 'collection',
				placeholder: 'Add Selector',
				default: {},
				displayOptions: {
					show: {
						resource: ['chat'],
						operation: ['completionV2'],
						'@version': [1, 2],
					},
				},
				options: [
					{
						displayName: 'Pricing Method',
						name: 'pricing_method',
						type: 'options',
						options: [
							{ name: 'Quality', value: 'quality' },
							{ name: 'Balance', value: 'balance' },
							{ name: 'Budget', value: 'budget' },
						],
						default: 'balance',
						description: 'Pricing strategy for model selection',
					},
				],
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: {
					show: {
						resource: ['chat'],
						operation: ['completionV2'],
					},
				},
				options: [
					{
						displayName: 'Temperature',
						name: 'temperature',
						type: 'number',
						default: 0.7,
						description: 'Controls creativity and diversity of generated text (0-2)',
						typeOptions: {
							minValue: 0,
							maxValue: 2,
						},
					},
					{
						displayName: 'Max Tokens',
						name: 'max_tokens',
						type: 'number',
						default: 100,
						description: 'Maximum tokens to generate',
						typeOptions: {
							minValue: 1,
							maxValue: 2048,
						},
					},
					{
						displayName: 'Replace Failed Models',
						name: 'replace_failed_models',
						type: 'boolean',
						default: false,
						description: 'Whether to replace failed models with similar ones if available',
					},
				],
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['image'],
					},
				},
				options: [
					{
						name: 'Generate Image',
						value: 'generate',
						action: 'Generate an image v0',
						routing: {
							request: {
								method: 'POST',
								url: '/v0/image/generation',
							},
						},
					},
					{
						name: 'Generate Image V1',
						value: 'generateV1',
						action: 'Generate an image v1',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/image/generation',
							},
						},
					},
				],
				default: 'generate',
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'string',
				default: 'openai/dall-e-3',
				required: true,
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							model: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							description: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Size',
				name: 'size',
				type: 'options',
				options: [
					{
						name: 'Square',
						value: 'square',
					},
					{
						name: 'Landscape',
						value: 'landscape',
					},
					{
						name: 'Portrait',
						value: 'portrait',
					},
				],
				default: 'landscape',
				required: true,
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							size: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Variations',
				name: 'variations',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 4,
				},
				default: 1,
				required: true,
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							variations: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Seed',
				name: 'seed',
				type: 'number',
				default: null,
				description: 'Seed for reproducibility (only for flux and ideogram models)',
				typeOptions: {
					minValue: 0,
					maxValue: 2147483647,
				},
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
			},
			{
				displayName: 'Enhance Prompt',
				name: 'enhance',
				type: 'boolean',
				default: false,
				description: 'Whether to use AI to enhance the original prompt',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
					},
				},
			},
			{
				displayName: 'Custom Enhancer',
				name: 'customEnhancer',
				type: 'string',
				default: '',
				description: 'Custom instructions for the AI to enhance the prompt',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generate'],
						enhance: [true],
					},
				},
			},
			// Image Generation V1 Fields
			{
				displayName: 'Model',
				name: 'model',
				type: 'options',
				description: 'Choose from the list, or specify ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				typeOptions: {
					loadOptionsMethod: 'getImageModels',
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
					},
				},
				routing: {
					request: {
						body: {
							model: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				description: 'A detailed textual description of the image to be generated',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
					},
				},
				routing: {
					request: {
						body: {
							description: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Size',
				name: 'size',
				type: 'options',
				options: [
					{
						name: 'Square',
						value: 'square',
					},
					{
						name: 'Square HD',
						value: 'square_hd',
					},
					{
						name: 'Landscape',
						value: 'landscape',
					},
					{
						name: 'Portrait',
						value: 'portrait',
					},
				],
				default: 'square',
				required: true,
				description: 'The desired image dimensions. Square HD is only available for fal-ai/bytedance/seedream/v4/edit model',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
					},
				},
				routing: {
					request: {
						body: {
							size: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Variations',
				name: 'variations',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 4,
				},
				default: 1,
				required: true,
				description: 'Number of images to generate. Minimum: 1, Maximum: 4',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
					},
				},
				routing: {
					request: {
						body: {
							variations: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Image URLs',
				name: 'image_urls',
				type: 'string',
				typeOptions: {
					multipleValues: true,
					multipleValueButtonText: 'Add Image URL',
				},
				default: [],
				description: 'An array of image URLs that will be used as context. Applies to fal-ai/nano-banana-edit and fal-ai/bytedance/seedream/v4/edit models',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
						model: ['fal-ai/nano-banana-edit', 'fal-ai/bytedance/seedream/v4/edit'],
					},
				},
				routing: {
					request: {
						body: {
							image_urls: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Image URL',
				name: 'image_url',
				type: 'string',
				default: '',
				description: 'String with the image URL to be used as context or edition base. Applies to fal-ai/ideogram/v3/replace-background and fal-ai/flux-pro/kontext models',
				displayOptions: {
					show: {
						resource: ['image'],
						operation: ['generateV1'],
						model: ['fal-ai/ideogram/v3/replace-background', 'fal-ai/flux-pro/kontext'],
					},
				},
				routing: {
					request: {
						body: {
							image_url: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['video'],
					},
				},
				options: [
					{
						name: 'Generate Video',
						value: 'generate',
						action: 'Generate a video from image',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/image/tovideo',
							},
						},
					},
				],
				default: 'generate',
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'options',
				description: 'Choose from the list, or specify ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				typeOptions: {
					loadOptionsMethod: 'getVideoModels',
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							model: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: {
					rows: 3,
				},
				default: '',
				required: true,
				description: 'A detailed textual description of the video to be generated',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							description: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Size',
				name: 'size',
				type: 'options',
				options: [
					{
						name: 'Square',
						value: 'square',
					},
					{
						name: 'Landscape',
						value: 'landscape',
					},
					{
						name: 'Portrait',
						value: 'portrait',
					},
				],
				default: 'landscape',
				required: true,
				description: 'The desired video dimensions',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							size: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Duration',
				name: 'duration',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 60,
				},
				default: 5,
				required: true,
				description: 'The duration in seconds of the video. Usually, 5 is a valid value, but the valid durations depend on the model',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							duration: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Image URL',
				name: 'image_url',
				type: 'string',
				default: '',
				required: true,
				description: 'The URL of the image to be taken as basis of the output video',
				placeholder: 'https://example.com/image.jpg',
				displayOptions: {
					show: {
						resource: ['video'],
						operation: ['generate'],
					},
				},
				routing: {
					request: {
						body: {
							image_url: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['tts'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						action: 'Convert text to speech',
						routing: {
							request: {
								method: 'POST',
								url: '/v1/tts/create',
							},
						},
					},
				],
				default: 'create',
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'options',
				options: [
					{
						name: 'Eleven Multilingual V2',
						value: 'eleven_multilingual_v2',
					},
					{
						name: 'TTS-1',
						value: 'tts-1',
					},
				],
				default: 'tts-1',
				required: true,
				description: 'Specifies the model to use for the TTS conversion',
				displayOptions: {
					show: {
						resource: ['tts'],
						operation: ['create'],
					},
				},
				routing: {
					request: {
						body: {
							model: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				description: 'The actual text content that you want to convert into speech (Up to 4,000 characters)',
				displayOptions: {
					show: {
						resource: ['tts'],
						operation: ['create'],
					},
				},
				routing: {
					request: {
						body: {
							text: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Voice',
				name: 'voice_id',
				type: 'options',
				options: [
					{
						name: 'Alloy',
						value: 'alloy',
					},
					{
						name: 'Echo',
						value: 'echo',
					},
					{
						name: 'Fable',
						value: 'fable',
					},
					{
						name: 'Onyx',
						value: 'onyx',
					},
					{
						name: 'Nova',
						value: 'nova',
					},
					{
						name: 'Shimmer',
						value: 'shimmer',
					},
				],
				default: 'alloy',
				required: true,
				description: 'Voice to use for TTS-1 model',
				displayOptions: {
					show: {
						resource: ['tts'],
						operation: ['create'],
						model: ['tts-1'],
					},
				},
				routing: {
					request: {
						body: {
							voice_id: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Voice',
				name: 'voice_id',
				type: 'options',
				description: 'Choose from the list, or specify voice ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
				hint: 'Please click on the three dots and then on "Refresh list" to see the full list of voices.',
				options: [
					{
						name: 'Load from ElevenLabs...',
						value: '',
						description: 'Click "Refresh list" to load available voices from ElevenLabs',
					},
					
					{
						name: 'Clyde',
						value: 'clyde',
						description: 'Great for character use-cases',
					}
				],
				typeOptions: {
					loadOptionsMethod: 'getElevenLabsVoices',
				},
				default: 'clyde',
				required: true,
				displayOptions: {
					show: {
						resource: ['tts'],
						operation: ['create'],
						model: ['eleven_multilingual_v2'],
					},
				},
				routing: {
					request: {
						body: {
							voice_id: '={{ $value }}',
						},
					},
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['agent'],
					},
				},
				options: [
					{ name: 'Add RAG', value: 'addRag', action: 'Add RAG to agent' },
					{ name: 'Create', value: 'create', action: 'Create a new agent' },
					{ name: 'Delete', value: 'delete', action: 'Delete agent' },
					{ name: 'Get Details', value: 'get', action: 'Get agent details' },
					{ name: 'List', value: 'list', action: 'List all agents' },
					{
						name: 'Prompt Completion',
						value: 'promptCompletion',
						action: 'Send a prompt to agent',
					},
					{ name: 'Update', value: 'update', action: 'Update agent details' },
				],
				default: 'list',
			},
			{
				displayName: 'Agent ID',
				name: 'agent_id',
				type: 'string',
				required: true,
				hint: 'e.g. agent_123456789',
				displayOptions: {
					show: {
						resource: ['agent'],
						operation: ['get', 'addRag', 'update', 'delete', 'promptCompletion'],
					},
				},
				default: '',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['agent'], operation: ['create', 'update'] } },
				default: '',
			},
			{
				displayName: 'Custom Prompt',
				name: 'custom_prompt',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				required: true,
				displayOptions: { show: { resource: ['agent'], operation: ['create', 'update'] } },
				default: '',
			},
			{
				displayName: 'Default LLM',
				name: 'default_llm',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['agent'], operation: ['create', 'update'] } },
				default: '',
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['agent'], operation: ['create', 'update'] } },
				default: '',
			},
			{
				displayName: 'Tags',
				name: 'tags',
				type: 'string',
				description: 'JSON array of tags, e.g. ["assistant","rag"]',
				hint: 'e.g. ["assistant","rag","customer-support"]',
				displayOptions: { show: { resource: ['agent'], operation: ['create', 'update'] } },
				default: '[]',
			},
			{
				displayName: 'RAG ID',
				name: 'ragId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['get', 'update', 'delete', 'promptCompletion'],
					},
				},
				default: '',
			},
			{
				displayName: 'RAG ID',
				name: 'ragId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['agent'],
						operation: ['addRag'],
					},
				},
				default: '',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
				default: '',
			},
			{
				displayName: 'Search Type',
				name: 'search_type',
				type: 'options',
				options: [
					{ name: 'Similarity', value: 'similarity' },
					{ name: 'Mmr', value: 'mmr' },
					{ name: 'Similarity_score_threshold', value: 'similarity_score_threshold' },
				],
				default: 'similarity',
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
			},
			{
				displayName: 'K',
				name: 'k',
				type: 'number',
				default: 4,
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
			},
			{
				displayName: 'Fetch_k',
				name: 'fetch_k',
				type: 'number',
				default: 10,
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
			},
			{
				displayName: 'Lambda_mult',
				name: 'lambda_mult',
				type: 'number',
				default: 0.5,
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
			},
			{
				displayName: 'Score_threshold',
				name: 'score_threshold',
				type: 'number',
				default: 0.5,
				displayOptions: { show: { resource: ['agent'], operation: ['promptCompletion'] } },
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['file'],
					},
				},
				options: [
					{
						name: 'Upload',
						value: 'upload',
						action: 'Upload a file',
						routing: {
							request: {
								method: 'POST',
								url: '/v0/file/upload',
								body: {
									file: '={{ $parameter["file"] }}',
								},
								json: false,
							},
						},
					},
				],
				default: 'upload',
			},
			{
				displayName: 'File',
				name: 'file',
				description: 'File to upload',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['file'],
						operation: ['upload'],
					},
				},
				typeOptions: {
					multipleValues: false,
					file: true,
				},
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['rag'],
					},
				},
				options: [
					{ name: 'Create', value: 'create', action: 'Create a new RAG' },
					{ name: 'Delete', value: 'delete', action: 'Delete a RAG' },
					{ name: 'Get', value: 'get', action: 'Get RAG by ID' },
					{ name: 'List', value: 'list', action: 'List all ra gs' },
					{ name: 'Prompt Completion', value: 'promptCompletion', action: 'Send a prompt to a RAG' },
					{ name: 'Update', value: 'update', action: 'Update a RAG with files' },
				],
				default: 'list',
			},
			{
				displayName: 'RAG ID',
				name: 'ragId',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['rag'], operation: ['get'] } },
				default: '',
			},
			{
				displayName: 'File',
				name: 'files',
				description: 'File to upload',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['rag'], operation: ['create', 'update'] } },
				typeOptions: { multipleValues: false, file: true },
				default: '',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Search Type',
				name: 'search_type',
				type: 'options',
				options: [
					{ name: 'Similarity', value: 'similarity' },
					{ name: 'Mmr', value: 'mmr' },
					{ name: 'Similarity_score_threshold', value: 'similarity_score_threshold' },
				],
				default: 'similarity',
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'K',
				name: 'k',
				type: 'number',
				default: 4,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Fetch_k',
				name: 'fetch_k',
				type: 'number',
				default: 10,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Lambda_mult',
				name: 'lambda_mult',
				type: 'number',
				default: 0.5,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Score_threshold',
				name: 'score_threshold',
				type: 'number',
				default: 0.5,
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['promptCompletion'],
					},
				},
			},
			{
				displayName: 'Name',
				name: 'ragName',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['rag'], operation: ['create'] } },
				default: '',
			},
			{
				displayName: 'Description',
				name: 'ragDescription',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['rag'], operation: ['create'] } },
				default: '',
			},
			{
				displayName: 'Chunking Options',
				name: 'chunkingOptions',
				type: 'collection',
				placeholder: 'Add Chunking Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['rag'],
						operation: ['create'],
					},
				},
				options: [
					{
						displayName: 'Breakpoint Threshold Type',
						name: 'breakpoint_threshold_type',
						type: 'options',
						options: [
							{ name: 'Percentile', value: 'percentile' },
							{ name: 'Interquartile', value: 'interquartile' },
							{ name: 'Standard Deviation', value: 'standard_deviation' },
							{ name: 'Gradient', value: 'gradient' },
						],
						default: 'percentile',
						description: 'Breakpoint threshold type for semantic chunking',
						displayOptions: {
							show: {
								chunking_method: ['semantic'],
							},
						},
					},
					{
						displayName: 'Buffer Size',
						name: 'buffer_size',
						type: 'number',
						default: 100,
						description: 'Buffer size for semantic chunking',
						displayOptions: {
							show: {
								chunking_method: ['semantic'],
							},
						},
					},
					{
						displayName: 'Chunk Overlap',
						name: 'chunk_overlap',
						type: 'number',
						default: 50,
						description: 'Number of overlapping tokens between chunks',
						displayOptions: {
							show: {
								chunking_method: ['fixed_size', 'recursive', 'markdown', 'python', 'semantic'],
							},
						},
					},
					{
						displayName: 'Chunk Size',
						name: 'chunk_size',
						type: 'number',
						default: 1000,
						description: 'Size of each chunk',
						displayOptions: {
							show: {
								chunking_method: ['fixed_size', 'recursive', 'markdown', 'python', 'semantic'],
							},
						},
					},
					{
						displayName: 'Chunking Method',
						name: 'chunking_method',
						type: 'options',
						options: [
							{ name: 'Fixed Size', value: 'fixed_size' },
							{ name: 'Markdown', value: 'markdown' },
							{ name: 'Python', value: 'python' },
							{ name: 'Recursive', value: 'recursive' },
							{ name: 'Semantic', value: 'semantic' },
						],
						default: 'fixed_size',
						description: 'Chunking method to use for generating the RAG base',
					},
					{
						displayName: 'Separator',
						name: 'separator',
						type: 'string',
						default: '\n',
						description: 'Separator for fixed_size chunking',
						displayOptions: {
							show: {
								chunking_method: ['fixed_size'],
							},
						},
					},
					{
						displayName: 'Separators',
						name: 'separators',
						type: 'string',
						default: '\n\n,\n, ,',
						description: 'Comma-separated list of separators for recursive chunking',
						displayOptions: {
							show: {
								chunking_method: ['recursive'],
							},
						},
					},
				],
			},
		],
	};

	methods = {
		loadOptions: {
			async getModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				try {
					const options: IHttpRequestOptions = {
						method: 'GET',
						url: 'https://api.straico.com/v1/models',
						headers: {
							Accept: 'application/json',
							'Content-Type': 'application/json',
						},
						json: true,
					};

					const response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'straicoApi',
						options,
					);

					if (!response?.success || !response?.data?.chat) {
						throw new NodeOperationError(this.getNode(), 'Invalid response format from the API');
					}

					return response.data.chat.map((model: any) => ({
						name: model.name,
						value: model.model,
						description: `Max tokens: ${model.max_output}, Price: ${model.pricing.coins} coins per ${model.pricing.words} words`,
					}));
				} catch (error) {
					Logger.error('Error loading models in "Straico" node', { error: error.message });
					throw new NodeOperationError(this.getNode(), `Failed to load models: ${error.message}`);
				}
			},
			async getVideoModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				try {
					const options: IHttpRequestOptions = {
						method: 'GET',
						url: 'https://api.straico.com/v2/models',
						headers: {
							Accept: 'application/json',
							'Content-Type': 'application/json',
						},
						json: true,
					};

					const response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'straicoApi',
						options,
					);

					if (!response?.data || !Array.isArray(response.data)) {
						throw new NodeOperationError(this.getNode(), 'Invalid response format from the API');
					}

					// Filter models with model_type: "video"
					const videoModels = response.data.filter((model: any) => model.model_type === 'video');

					return videoModels.map((model: any) => ({
						name: model.name,
						value: model.id,
						description: model.description || `Video model: ${model.name}`,
					}));
				} catch (error) {
					Logger.error('Error loading video models in "Straico" node', { error: error.message });
					throw new NodeOperationError(this.getNode(), `Failed to load video models: ${error.message}`);
				}
			},
			async getImageModels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				try {
					const options: IHttpRequestOptions = {
						method: 'GET',
						url: 'https://api.straico.com/v2/models',
						headers: {
							Accept: 'application/json',
							'Content-Type': 'application/json',
						},
						json: true,
					};

					const response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'straicoApi',
						options,
					);

					if (!response?.data || !Array.isArray(response.data)) {
						throw new NodeOperationError(this.getNode(), 'Invalid response format from the API');
					}

					// Filter models with model_type: "image"
					const imageModels = response.data.filter((model: any) => model.model_type === 'image');

					return imageModels.map((model: any) => ({
						name: model.name,
						value: model.id,
						description: model.description || `Image model: ${model.name}`,
					}));
				} catch (error) {
					Logger.error('Error loading image models in "Straico" node', { error: error.message });
					throw new NodeOperationError(this.getNode(), `Failed to load image models: ${error.message}`);
				}
			},
			async getElevenLabsVoices(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				// Static options that are always available
				const staticVoices = [
					{
						name: 'Clyde',
						value: 'clyde',
						description: 'Great for character use-cases',
					}
				];

				try {
					const options: IHttpRequestOptions = {
						method: 'GET',
						url: 'https://api.straico.com/v1/tts/elevenlabslist',
						headers: {
							Accept: 'application/json',
							'Content-Type': 'application/json',
						},
						json: true,
					};

					const response = await this.helpers.httpRequestWithAuthentication.call(
						this,
						'straicoApi',
						options,
					);

					if (!response?.data?.voices || !Array.isArray(response.data.voices)) {
						// Return static voices if the API response is invalid
						return staticVoices;
					}

					const apiVoices = response.data.voices.map((voice: any) => ({
						name: voice.name,
						value: voice.voice_id,
						description: voice.description || `Voice: ${voice.name}`,
					}));

					// Combine static and API voices, removing duplicates based on name (not value for static voices)
					const staticNames = new Set(staticVoices.map(v => v.name.toLowerCase()));
					const uniqueApiVoices = apiVoices.filter((voice: any) => !staticNames.has(voice.name.toLowerCase()));

					// Return static voices first, then API voices
					return [...staticVoices, ...uniqueApiVoices];
				} catch (error) {
					Logger.error('Error loading ElevenLabs voices in "Straico" node', { error: error.message });
					// Return static voices instead of throwing an error
					return staticVoices;
				}
			},
		},
	};

	async execute(this: IExecuteFunctions) {
		const items = this.getInputData();
		const returnData = [];

		for (let i = 0; i < items.length; i++) {
			const resource = this.getNodeParameter('resource', i) as string;
			const operation = this.getNodeParameter('operation', i) as string;

			if (resource === 'file' && operation === 'upload') {
				const binaryPropertyName = this.getNodeParameter('file', i) as string;
				const item = items[i];

				if (!item.binary || !item.binary[binaryPropertyName]) {
					throw new NodeOperationError(
						this.getNode(),
						`No binary data property "${binaryPropertyName}" found on item!`,
					);
				}

				const binaryData = item.binary[binaryPropertyName];
				const bufferData = await this.helpers.getBinaryDataBuffer(i, binaryPropertyName);
				const fileName = binaryData.fileName || 'uploaded_file.pdf';

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v0/file/upload',
					headers: {
						'Content-Type': 'multipart/form-data',
					},
					body: {
						file: bufferData,
						fileName: fileName,
					},
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'create') {
				const name = this.getNodeParameter('ragName', i) as string;
				const description = this.getNodeParameter('ragDescription', i) as string;
				const fileField = this.getNodeParameter('files', i) as string;
				const chunkingOptions = (this.getNodeParameter('chunkingOptions', i, {}) || {}) as Record<
					string,
					any
				>;
				
				const formData: Record<string, any> = {
					name,
					description,
				};
				
				if (chunkingOptions.chunking_method) {
					formData.chunking_method = chunkingOptions.chunking_method;
					if (chunkingOptions.chunk_size !== undefined) {
						formData.chunk_size = chunkingOptions.chunk_size.toString();
					}
					if (chunkingOptions.chunk_overlap !== undefined) {
						formData.chunk_overlap = chunkingOptions.chunk_overlap.toString();
					}
					if (
						chunkingOptions.separator !== undefined &&
						chunkingOptions.chunking_method === 'fixed_size'
					) {
						formData.separator = chunkingOptions.separator;
					}
					if (
						chunkingOptions.separators !== undefined &&
						chunkingOptions.chunking_method === 'recursive'
					) {
						const separatorsArr = chunkingOptions.separators
							.split(',')
							.map((s: string) => s.trim());
						formData.separators = JSON.stringify(separatorsArr);
					}
					if (
						chunkingOptions.breakpoint_threshold_type !== undefined &&
						chunkingOptions.chunking_method === 'semantic'
					) {
						formData.breakpoint_threshold_type = chunkingOptions.breakpoint_threshold_type;
					}
					if (
						chunkingOptions.buffer_size !== undefined &&
						chunkingOptions.chunking_method === 'semantic'
					) {
						formData.buffer_size = chunkingOptions.buffer_size.toString();
					}
				}
				
				const binaryData = items[i].binary?.[fileField];
				if (!binaryData) {
					throw new NodeOperationError(
						this.getNode(),
						`No binary data property "${fileField}" found on item!`,
					);
				}
				const bufferData = await this.helpers.getBinaryDataBuffer(i, fileField);
				const fileName = binaryData.fileName || 'uploaded_file.pdf';
				
				formData.files = {
					value: bufferData,
					options: {
						filename: fileName,
					},
				};
				
				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v0/rag',
					headers: {
						'Content-Type': 'multipart/form-data',
					},
					body: formData,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);
				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'list') {
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: 'https://api.straico.com/v0/rag/user',
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'get') {
				const ragId = this.getNodeParameter('ragId', i) as string;
				
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: `https://api.straico.com/v0/rag/${ragId}`,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'update') {
				const ragId = this.getNodeParameter('ragId', i) as string;
				const fileField = this.getNodeParameter('files', i) as string;
				
				const binaryData = items[i].binary?.[fileField];
				if (!binaryData) {
					throw new NodeOperationError(
						this.getNode(),
						`No binary data property "${fileField}" found on item!`,
					);
				}
				const bufferData = await this.helpers.getBinaryDataBuffer(i, fileField);
				const fileName = binaryData.fileName || 'uploaded_file.pdf';
				
				const formData = {
					files: {
						value: bufferData,
						options: {
							filename: fileName,
						},
					},
				};
				
				const options: IHttpRequestOptions = {
					method: 'PUT',
					url: `https://api.straico.com/v0/rag/${ragId}`,
					headers: {
						'Content-Type': 'multipart/form-data',
					},
					body: formData,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'delete') {
				const ragId = this.getNodeParameter('ragId', i) as string;
				
				const options: IHttpRequestOptions = {
					method: 'DELETE',
					url: `https://api.straico.com/v0/rag/${ragId}`,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'rag' && operation === 'promptCompletion') {
				const ragId = this.getNodeParameter('ragId', i) as string;
				const prompt = this.getNodeParameter('prompt', i) as string;
				const model = this.getNodeParameter('model', i) as string;
				const search_type = this.getNodeParameter('search_type', i) as string;
				const k = this.getNodeParameter('k', i) as number;
				const fetch_k = this.getNodeParameter('fetch_k', i) as number;
				const lambda_mult = this.getNodeParameter('lambda_mult', i) as number;
				const score_threshold = this.getNodeParameter('score_threshold', i) as number;
				const simplify = this.getNodeParameter('simplify', i, false) as boolean;

				const body: any = { prompt, model };
				if (search_type) body.search_type = search_type;
				if (k) body.k = k;
				if (fetch_k) body.fetch_k = fetch_k;
				if (lambda_mult) body.lambda_mult = lambda_mult;
				if (score_threshold) body.score_threshold = score_threshold;

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: `https://api.straico.com/v0/rag/${ragId}/prompt`,
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded',
					},
					body,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				let outputData = response;
				if (simplify && response && typeof response === 'object') {
					outputData = {
						id: response.id,
						message: response.message,
						model: response.model,
						usage: response.usage,
						created_at: response.created_at,
					};
				}

				returnData.push({ 
					json: outputData,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'update') {
				const agentId = this.getNodeParameter('agent_id', i) as string;
				const name = this.getNodeParameter('name', i) as string;
				const custom_prompt = this.getNodeParameter('custom_prompt', i) as string;
				const default_llm = this.getNodeParameter('default_llm', i) as string;
				const description = this.getNodeParameter('description', i) as string;
				const tags = this.getNodeParameter('tags', i) as string;
				const body: any = { name, custom_prompt, default_llm, description };
				if (tags) body.tags = JSON.parse(tags);

				const options: IHttpRequestOptions = {
					method: 'PUT',
					url: `https://stapi.straico.com/v0/agent/${agentId}`,
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded',
					},
					body,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'delete') {
				const agentId = this.getNodeParameter('agent_id', i) as string;
				
				const options: IHttpRequestOptions = {
					method: 'DELETE',
					url: `https://api.straico.com/v0/agent/${agentId}`,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'promptCompletion') {
				const agentId = this.getNodeParameter('agent_id', i) as string;
				const prompt = this.getNodeParameter('prompt', i) as string;
				const search_type = this.getNodeParameter('search_type', i) as string;
				const k = this.getNodeParameter('k', i) as number;
				const fetch_k = this.getNodeParameter('fetch_k', i) as number;
				const lambda_mult = this.getNodeParameter('lambda_mult', i) as number;
				const score_threshold = this.getNodeParameter('score_threshold', i) as number;
				const simplify = this.getNodeParameter('simplify', i, false) as boolean;

				const body: any = { prompt };
				if (search_type) body.search_type = search_type;
				if (k) body.k = k;
				if (fetch_k) body.fetch_k = fetch_k;
				if (lambda_mult) body.lambda_mult = lambda_mult;
				if (score_threshold) body.score_threshold = score_threshold;
				const options: IHttpRequestOptions = {
					method: 'POST',
					url: `https://api.straico.com/v0/agent/${agentId}/prompt`,
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded',
					},
					body,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				let outputData = response;
				if (simplify && response && typeof response === 'object') {
					outputData = {
						id: response.id,
						message: response.message,
						model: response.model,
						usage: response.usage,
						created_at: response.created_at,
					};
				}

				returnData.push({ 
					json: outputData,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'user' && operation === 'get') {
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: 'https://api.straico.com/v0/user',
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'models' && operation === 'getAll') {
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: 'https://api.straico.com/v1/models',
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				if (response.data) {
					if (Array.isArray(response.data.chat)) {
						for (const model of response.data.chat) {
							returnData.push({ json: { ...model, type: 'chat' }, pairedItem: { item: i } });
						}
					}
					if (Array.isArray(response.data.image)) {
						for (const imageGroup of response.data.image) {
							if (Array.isArray(imageGroup)) {
								for (const model of imageGroup) {
									returnData.push({ json: { ...model, type: 'image' }, pairedItem: { item: i } });
								}
							} else if (imageGroup) {
								returnData.push({ json: { ...imageGroup, type: 'image' }, pairedItem: { item: i } });
							}
						}
					}
				} else {
					returnData.push({ json: response, pairedItem: { item: i } });
				}
			} else if (resource === 'models' && operation === 'getAllModelsInfo') {
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: 'https://api.straico.com/v2/models',
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ json: response, pairedItem: { item: i } });
			} else if (resource === 'models' && operation === 'getSpecificModel') {
				const modelId = this.getNodeParameter('modelId', i) as string;

				if (!modelId) {
					throw new NodeOperationError(this.getNode(), 'Model ID is required for getting specific model information.');
				}

				const options: IHttpRequestOptions = {
					method: 'GET',
					url: `https://api.straico.com/v2/models/${modelId}`,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ json: response, pairedItem: { item: i } });
			} else if (resource === 'prompt' && operation === 'completion') {
				const models = this.getNodeParameter('models', i, []);
				const smartLlmSelector = this.getNodeParameter('smart_llm_selector', i, undefined);
				const message = this.getNodeParameter('message', i);
				const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<
					string,
					any
				>;
				const simplify = this.getNodeParameter('simplify', i, false) as boolean;

				const hasModels = Array.isArray(models) && models.length > 0;
				const isSmartSelectorObj =
					smartLlmSelector &&
					typeof smartLlmSelector === 'object' &&
					!Array.isArray(smartLlmSelector);
				const hasSmartSelector =
					isSmartSelectorObj &&
					('quantity' in smartLlmSelector || 'pricing_method' in smartLlmSelector);
				if (!hasModels && !hasSmartSelector) {
					throw new NodeOperationError(
						this.getNode(),
						'You must provide either models or smart_llm_selector.',
					);
				}
				if (hasModels && hasSmartSelector) {
					throw new NodeOperationError(
						this.getNode(),
						'You cannot provide both models and smart_llm_selector.',
					);
				}

				const body: Record<string, any> = { message };
				if (hasModels) {
					body.models = models;
				}
				if (hasSmartSelector) {
					body.smart_llm_selector = smartLlmSelector;
				}

				const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg'];
				let imagesArr: string[] = [];
				if (
					typeof additionalFields.file_urls === 'string' &&
					additionalFields.file_urls.trim() !== ''
				) {
					const arr = additionalFields.file_urls
						.split(',')
						.map((url: string) => url.trim())
						.filter((url: string) => url);
					const fileUrlsArr = arr.filter((url: string) => {
						const isImage = imageExtensions.some((ext) => url.toLowerCase().includes(ext));
						if (isImage) imagesArr.push(url);
						return !isImage;
					});
					if (fileUrlsArr.length > 0) body.file_urls = fileUrlsArr;
				}
				if (
					typeof additionalFields.youtube_urls === 'string' &&
					additionalFields.youtube_urls.trim() !== ''
				) {
					const arr = additionalFields.youtube_urls
						.split(',')
						.map((url: string) => url.trim())
						.filter((url: string) => url);
					if (arr.length > 0) body.youtube_urls = arr;
				}
				if (typeof additionalFields.images === 'string' && additionalFields.images.trim() !== '') {
					const arr = additionalFields.images
						.split(',')
						.map((url: string) => url.trim())
						.filter((url: string) => url);
					imagesArr = imagesArr.concat(arr);
				}
				if (imagesArr.length > 0) body.images = imagesArr;

				['temperature', 'max_tokens', 'replace_failed_models', 'display_transcripts'].forEach(
					(field) => {
						if (additionalFields[field] !== undefined) {
							body[field] = additionalFields[field];
						}
					},
				);

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v1/prompt/completion',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				let outputData = response;
				if (simplify && response && typeof response === 'object') {
					outputData = {
						id: response.id,
						message: response.message,
						model: response.model,
						usage: response.usage,
						created_at: response.created_at,
					};
				}

				returnData.push({ 
					json: outputData,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'chat' && operation === 'completionV2') {
				const models = this.getNodeParameter('models', i, []);
				const smartLlmSelector = this.getNodeParameter('smart_llm_selector', i, undefined);
				const previousMessages = this.getNodeParameter('previousMessages', i, '') as any; // Can be string or object/array
				const messagesData = this.getNodeParameter('messages', i) as any;
				const additionalFields = this.getNodeParameter('additionalFields', i, {}) as Record<
					string,
					any
				>;

				// Validate models vs smart selector logic
				const hasModels = Array.isArray(models) && models.length > 0;
				const isSmartSelectorObj =
					smartLlmSelector &&
					typeof smartLlmSelector === 'object' &&
					!Array.isArray(smartLlmSelector);
				const hasSmartSelector =
					isSmartSelectorObj &&
					'pricing_method' in smartLlmSelector;
				
				if (!hasModels && !hasSmartSelector) {
					throw new NodeOperationError(
						this.getNode(),
						'You must provide either models or smart_llm_selector.',
					);
				}
				if (hasModels && hasSmartSelector) {
					throw new NodeOperationError(
						this.getNode(),
						'You cannot provide both models and smart_llm_selector.',
					);
				}

				// Function to normalize content format
				const normalizeContent = (content: any): any[] => {
					if (!content) return [];
					
					// If content is a simple string, convert to structured format
					if (typeof content === 'string') {
						return [{ type: 'text', text: content }];
					}
					
					// If content is already an array of structured objects, return as-is
					if (Array.isArray(content)) {
						return content.map(item => {
							// If item is a string, convert to structured format
							if (typeof item === 'string') {
								return { type: 'text', text: item };
							}
							// If item is already structured, return as-is
							return item;
						});
					}
					
					// If content is a single structured object, wrap in array
					if (typeof content === 'object' && content.type) {
						return [content];
					}
					
					return [];
				};

				// Start with previous messages if provided
				const messages: any[] = [];
				
				// Process previous messages from drag & drop
				if (previousMessages) {
					try {
						let parsedPreviousMessages: any[] = [];
						
						// Case 1: previousMessages is already an array (direct drag & drop)
						if (Array.isArray(previousMessages)) {
							parsedPreviousMessages = previousMessages;
						}
						// Case 2: previousMessages is an object with array structure
						else if (typeof previousMessages === 'object' && previousMessages !== null) {
							// Handle case where it's wrapped in an object structure
							if (Array.isArray(previousMessages.value)) {
								parsedPreviousMessages = previousMessages.value;
							} else if (previousMessages.data && Array.isArray(previousMessages.data)) {
								parsedPreviousMessages = previousMessages.data;
							} else {
								// Try to find array in object properties
								const arrayProp = Object.values(previousMessages).find(val => Array.isArray(val));
								if (arrayProp) {
									parsedPreviousMessages = arrayProp as any[];
								} else {
									// Handle edge case where object might have toString representation
									const objString = previousMessages.toString();
									if (objString.includes('[Array:') || objString.startsWith('Array:')) {
										// Convert object back to string and process as string
										const jsonMatch = objString.match(/(\[{.*}\])/s);
										if (jsonMatch) {
											parsedPreviousMessages = JSON.parse(jsonMatch[1]);
										}
									}
								}
							}
						}
						// Case 3: previousMessages is a string (JSON or with n8n artifacts)
						else if (typeof previousMessages === 'string' && previousMessages.trim()) {
							// Clean the string from n8n drag & drop artifacts
							let cleanedMessages = previousMessages.trim();
							
							// Remove n8n array wrapper patterns:
							// Pattern 1: [Array: [...]] -> [...]
							if (cleanedMessages.startsWith('[Array: ') && cleanedMessages.endsWith(']')) {
								cleanedMessages = cleanedMessages.slice(8, -1); // Remove '[Array: ' and final ']'
							}
							
							// Pattern 2: Array: [...] -> [...]
							if (cleanedMessages.startsWith('Array: ')) {
								cleanedMessages = cleanedMessages.slice(7); // Remove 'Array: '
							}
							
							// Pattern 3: Remove any remaining wrapper patterns like: [Object, Object] or similar
							// If it looks like n8n object representation, try to extract the JSON part
							const jsonMatch = cleanedMessages.match(/(\[{.*}\])/s);
							if (jsonMatch) {
								cleanedMessages = jsonMatch[1];
							}
							
							parsedPreviousMessages = JSON.parse(cleanedMessages);
						}
						
						// Process the array of messages
						if (Array.isArray(parsedPreviousMessages)) {
							for (const prevMsg of parsedPreviousMessages) {
								if (prevMsg && typeof prevMsg === 'object') {
									const normalizedMessage = {
										role: prevMsg.role || 'user',
										content: normalizeContent(prevMsg.content),
									};
									if (normalizedMessage.content.length > 0) {
										messages.push(normalizedMessage);
									}
								}
							}
						}
					} catch (error) {
						throw new NodeOperationError(
							this.getNode(),
							`Invalid format in previous messages. Input type: ${typeof previousMessages}. Original input: "${JSON.stringify(previousMessages)}". Error: ${error.message}`,
						);
					}
				}

				// Process new messages from the fixedCollection format
				if (messagesData?.message && Array.isArray(messagesData.message)) {
					for (const msg of messagesData.message) {
						const message: any = {
							role: msg.role || 'user',
							content: [],
						};

						// Process content items from fixedCollection
						if (msg.content?.item && Array.isArray(msg.content.item)) {
							for (const contentItem of msg.content.item) {
								if (contentItem.type === 'text' && contentItem.text) {
									message.content.push({
										type: 'text',
										text: contentItem.text,
									});
								} else if (contentItem.type === 'image_url' && contentItem.image_url) {
									// Handle the nested URL structure from fixedCollection
									let imageUrl = '';
									if (contentItem.image_url.url && Array.isArray(contentItem.image_url.url)) {
										// If url is an array (from fixedCollection), get the first item's url
										imageUrl = contentItem.image_url.url[0]?.url || '';
									} else if (typeof contentItem.image_url.url === 'string') {
										// If url is directly a string
										imageUrl = contentItem.image_url.url;
									} else if (typeof contentItem.image_url === 'string') {
										// If image_url is directly a string
										imageUrl = contentItem.image_url;
									}
									
									if (imageUrl) {
										message.content.push({
											type: 'image_url',
											image_url: {
												url: imageUrl,
											},
										});
									}
								}
							}
						}

						// Add message only if it has content
						if (message.content.length > 0) {
							messages.push(message);
						}
					}
				}

				// Validate that we have at least one message
				if (messages.length === 0) {
					throw new NodeOperationError(
						this.getNode(),
						'At least one message is required for chat completion. Provide either previous messages or new messages.',
					);
				}

				const body: Record<string, any> = { messages };
				
				// Process additional fields
				['temperature', 'max_tokens', 'replace_failed_models'].forEach((field) => {
					if (additionalFields[field] !== undefined) {
						body[field] = additionalFields[field];
					}
				});
				
				// Handle models vs smart selector
				if (hasModels) {
					// For chat completion v2, we need to send a single model, not an array
					body.model = models[0];
				}
				if (hasSmartSelector) {
					// For chat completion v2, set quantity to 1 since it only supports single model
					const selectorWithQuantity = { ...smartLlmSelector, quantity: 1 };
					body.smart_llm_selector = selectorWithQuantity;
				}

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v2/chat/completions',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'image' && operation === 'generate') {
				const model = this.getNodeParameter('model', i);
				const description = this.getNodeParameter('description', i);
				const size = this.getNodeParameter('size', i);
				const variations = this.getNodeParameter('variations', i);
				const seed = this.getNodeParameter('seed', i, undefined);
				const enhanceValue = Boolean(this.getNodeParameter('enhance', i, false));
				let customEnhancer;
				if (enhanceValue === true) {
					customEnhancer = this.getNodeParameter('customEnhancer', i, undefined);
				}

				const body: any = {
					model,
					description,
					size,
					variations,
				};
				if (
					seed !== undefined &&
					seed !== null &&
					typeof model === 'string' &&
					(model.startsWith('flux') || model.startsWith('ideogram'))
				) {
					body.seed = seed;
				}
				if (enhanceValue === true) {
					body.enhance = true;
					if (customEnhancer) body.customEnhancer = customEnhancer;
				}
				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v0/image/generation',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'image' && operation === 'generateV1') {
				const model = this.getNodeParameter('model', i);
				const description = this.getNodeParameter('description', i);
				const size = this.getNodeParameter('size', i);
				const variations = this.getNodeParameter('variations', i);
				
				const body: any = {
					model,
					description,
					size,
					variations,
				};

				// Add image_urls for specific models
				if (model === 'fal-ai/nano-banana-edit' || model === 'fal-ai/bytedance/seedream/v4/edit') {
					const imageUrls = this.getNodeParameter('image_urls', i, []) as string[];
					if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
						body.image_urls = imageUrls;
					}
				}

				// Add image_url for specific models
				if (model === 'fal-ai/ideogram/v3/replace-background' || model === 'fal-ai/flux-pro/kontext') {
					const imageUrl = this.getNodeParameter('image_url', i, '');
					if (imageUrl) {
						body.image_url = imageUrl;
					}
				}

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v1/image/generation',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'video' && operation === 'generate') {
				const model = this.getNodeParameter('model', i);
				const description = this.getNodeParameter('description', i);
				const size = this.getNodeParameter('size', i);
				const duration = this.getNodeParameter('duration', i);
				const image_url = this.getNodeParameter('image_url', i);

				const body: any = {
					model,
					description,
					size,
					duration,
					image_url,
				};

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v1/image/tovideo',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'tts' && operation === 'create') {
				const model = this.getNodeParameter('model', i);
				const text = this.getNodeParameter('text', i);
				const voice_id = this.getNodeParameter('voice_id', i);

				const body: any = {
					model,
					text,
					voice_id,
				};

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v1/tts/create',
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'file' && operation !== 'upload') {
				returnData.push({ json: { message: 'Operation not implemented' }, pairedItem: { item: i } });
			} else if (resource === 'agent' && operation === 'create') {
				const name = this.getNodeParameter('name', i) as string;
				const custom_prompt = this.getNodeParameter('custom_prompt', i) as string;
				const default_llm = this.getNodeParameter('default_llm', i) as string;
				const description = this.getNodeParameter('description', i) as string;
				const tags = this.getNodeParameter('tags', i) as string;

				const body: any = { name, custom_prompt, default_llm, description };
				if (tags) body.tags = tags;

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: 'https://api.straico.com/v0/agent',
					headers: {
						'Content-Type': 'application/x-www-form-urlencoded',
					},
					body,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'get') {
				const agentId = this.getNodeParameter('agent_id', i) as string;
				
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: `https://api.straico.com/v0/agent/${agentId}`,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'list') {
				const options: IHttpRequestOptions = {
					method: 'GET',
					url: 'https://api.straico.com/v0/agent/',
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else if (resource === 'agent' && operation === 'addRag') {
				const agentId = this.getNodeParameter('agent_id', i) as string;
				const ragId = this.getNodeParameter('ragId', i) as string;
				const body = { rag: ragId };

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: `https://stapi.straico.com/v0/agent/${agentId}/rag`,
					headers: {
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				};

				const response = await this.helpers.httpRequestWithAuthentication.call(
					this,
					'straicoApi',
					options,
				);

				returnData.push({ 
					json: response,
					pairedItem: {
						item: i,
					},
				});
			} else {
				returnData.push(items[i]);
			}
		}

		return this.prepareOutputData(returnData);
	}
}
