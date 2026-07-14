// src/services/contact.service.ts
import api from './http/api'

interface ContactFormData {
  name: string
  email: string
  phone?: string
  subject: string
  category: string
  message: string
}

class ContactService {
  async sendMessage(data: ContactFormData): Promise<void> {
    try {
      const response = await api.post('/contact', data)
      return response.data
    } catch (error) {
      console.error('Error sending message:', error)
      throw error
    }
  }
}

export const contactService = new ContactService()
export default contactService